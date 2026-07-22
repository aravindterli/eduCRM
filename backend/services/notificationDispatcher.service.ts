import prisma from '../config/prisma';
import CommunicationService from './communication.service';
import NotificationService from './notification.service';
import { getSocket } from '../src/config/socket';

// ─────────────────────────────────────────────────────────────────────────────
// NOTIFICATION DISPATCHER SERVICE
// Reads PENDING rows from ScheduledNotification, dispatches to correct channel,
// and marks them SENT or FAILED. Called every minute by the scheduler.
// ─────────────────────────────────────────────────────────────────────────────

const MAX_RETRIES = 3;

class NotificationDispatcherService {
  // ─── MAIN DISPATCHER (called by cron every minute) ────────────────────────
  async dispatchDue(): Promise<void> {
    const now = new Date();
    const windowEnd = new Date(now.getTime() + 60_000); // next 1 minute window

    const pending = await (prisma as any).scheduledNotification.findMany({
      where: {
        status: 'PENDING',
        scheduledAt: { lte: windowEnd },
        retryCount: { lt: MAX_RETRIES },
      },
      take: 100, // safety cap per run
    });

    if (pending.length === 0) return;
    console.log(`[Dispatcher] Processing ${pending.length} scheduled notification(s)...`);

    await Promise.allSettled(pending.map((n: any) => this.dispatch(n)));
  }

  // ─── SINGLE DISPATCH ──────────────────────────────────────────────────────
  private async dispatch(n: any): Promise<void> {
    // Optimistic lock: mark as processing to prevent double-dispatch
    const locked = await (prisma as any).scheduledNotification.updateMany({
      where: { id: n.id, status: 'PENDING' },
      data: { status: 'PROCESSING' },
    });

    if (locked.count === 0) return; // another process grabbed it

    try {
      const payload = (n.payload as Record<string, any>) || {};
      let result: { success: boolean; error?: string };

      switch (n.channel) {
        case 'EMAIL':
          result = await this.sendEmail(n, payload);
          break;
        case 'SMS':
          result = await this.sendSMS(n, payload);
          break;
        case 'RCS':
          result = await this.sendRCS(n, payload);
          break;
        case 'WHATSAPP':
          result = await this.sendWhatsApp(n, payload);
          break;
        case 'INTERNAL':
          result = await this.sendInternal(n, payload);
          break;
        default:
          result = { success: false, error: `Unknown channel: ${n.channel}` };
      }

      if (result.success) {
        await (prisma as any).scheduledNotification.update({
          where: { id: n.id },
          data: { status: 'SENT', sentAt: new Date() },
        });
        console.log(`[Dispatcher] ✅ ${n.channel} → ${n.contactInfo || n.recipientId} (${n.trigger})`);
        // Update campaign progress counter
        if (n.marketingCampaignId) await this.updateCampaignProgress(n.marketingCampaignId, n.tenantId, 'sent');
      } else {
        throw new Error(result.error || 'Unknown dispatch error');
      }
    } catch (err: any) {
      const newRetryCount = (n.retryCount || 0) + 1;
      const isFinal = newRetryCount >= MAX_RETRIES;
      await (prisma as any).scheduledNotification.update({
        where: { id: n.id },
        data: {
          status: isFinal ? 'FAILED' : 'PENDING',
          retryCount: newRetryCount,
          errorLog: err.message,
        },
      });
      console.error(`[Dispatcher] ❌ ${n.channel} → ${n.contactInfo || n.recipientId}: ${err.message} (retry ${newRetryCount}/${MAX_RETRIES})`);
      // Update campaign failure counter only on final failure
      if (isFinal && n.marketingCampaignId) await this.updateCampaignProgress(n.marketingCampaignId, n.tenantId, 'failed');
    }
  }

  // ─── CAMPAIGN PROGRESS TRACKER ────────────────────────────────────────────
  private async updateCampaignProgress(campaignId: string, tenantId: string, outcome: 'sent' | 'failed') {
    try {
      if (outcome === 'sent') {
        await (prisma as any).marketingCampaign.update({
          where: { id: campaignId },
          data: { sentCount: { increment: 1 } },
        });
      } else {
        await (prisma as any).marketingCampaign.update({
          where: { id: campaignId },
          data: { failedCount: { increment: 1 } },
        });
      }

      const campaign = await (prisma as any).marketingCampaign.findUnique({
        where: { id: campaignId },
        select: { sentCount: true, failedCount: true, targetCount: true, status: true },
      });
      if (!campaign) return;

      const pending = await (prisma as any).scheduledNotification.count({
        where: { marketingCampaignId: campaignId, status: { in: ['PENDING', 'PROCESSING'] } },
      });

      const io = getSocket();

      if (pending === 0 && campaign.status === 'IN_PROGRESS') {
        await (prisma as any).marketingCampaign.update({
          where: { id: campaignId },
          data: { status: 'COMPLETED', completedAt: new Date() },
        });
        if (io) {
          io.to(`tenant:${tenantId}`).emit('campaign:completed', {
            campaignId,
            sent: campaign.sentCount,
            failed: campaign.failedCount,
            total: campaign.targetCount,
          });
        }
        console.log(`[Dispatcher] 🎉 Campaign ${campaignId} COMPLETED. Sent: ${campaign.sentCount}, Failed: ${campaign.failedCount}`);
      } else {
        if (io) {
          io.to(`tenant:${tenantId}`).emit('campaign:progress', {
            campaignId,
            sent: campaign.sentCount,
            failed: campaign.failedCount,
            pending,
            total: campaign.targetCount,
          });
        }
      }
    } catch (err: any) {
      console.error(`[Dispatcher] Campaign progress update error for ${campaignId}:`, err.message);
    }
  }

  // ─── CHANNEL SENDERS ──────────────────────────────────────────────────────


  private async sendEmail(n: any, payload: Record<string, any>) {
    const to = n.contactInfo;
    if (!to) return { success: false, error: 'No email address' };
    const templateKey = n.templateKey || n.templateId || 'generic';
    return CommunicationService.sendEmail(n.tenantId, to, templateKey, payload, n.leadId ?? undefined, n.templateId ?? undefined, n.id);
  }

  private async sendSMS(n: any, payload: Record<string, any>) {
    const phone = n.contactInfo;
    if (!phone) return { success: false, error: 'No phone number' };
    const body = n.body || this.renderTemplate(payload.message || `Hi ${payload.name || 'there'}, you have a notification from CentraCRM.`, payload);
    return CommunicationService.sendSMS(n.tenantId, phone, body, n.leadId ?? undefined);
  }

  private async sendRCS(n: any, payload: Record<string, any>) {
    const phone = n.contactInfo;
    if (!phone) return { success: false, error: 'No phone number' };
    const body = n.body || this.renderTemplate(payload.message || `Hi ${payload.name || 'there'}, you have a notification from CentraCRM.`, payload);
    return (CommunicationService as any).sendRCS(n.tenantId, phone, body, n.leadId ?? undefined);
  }

  private async sendWhatsApp(n: any, payload: Record<string, any>) {
    const phone = n.contactInfo;
    if (!phone) return { success: false, error: 'No phone number' };
    const body = n.body || this.renderTemplate(payload.message || `Hi ${payload.name || 'there'}, you have a notification from CentraCRM.`, payload);
    return CommunicationService.sendWhatsApp(n.tenantId, phone, body, n.leadId ?? undefined);
  }

  private async sendInternal(n: any, payload: Record<string, any>) {
    const userId = n.recipientId;
    const tenantId = n.tenantId;
    if (!userId) return { success: false, error: 'No recipientId for internal notification' };

    let title = n.subject;
    let message = n.body;

    if (!title || !message) {
      const defaults = this.getDefaultContent(n.trigger, payload);
      title = title || defaults.subject;
      message = message || defaults.body;
    }

    await NotificationService.create(tenantId, {
      userId,
      title,
      message,
      type: n.trigger,
      leadId: n.leadId ?? undefined,
    });
    return { success: true };
  }

  private getDefaultContent(trigger: string, payload: Record<string, any>): { subject: string; body: string } {
    switch (trigger) {
      case 'LEAD_CREATED':
        return {
          subject: '🆕 New Lead Created',
          body: `Lead: ${payload.name || 'Lead'} from ${payload.leadSource || 'Unknown source'}`
        };
      case 'LEAD_ASSIGNED':
        return {
          subject: '🚀 New Lead Assigned',
          body: `New lead: ${payload.name || 'Lead'} has been assigned to ${payload.staffName || 'you'}`
        };
      case 'FOLLOW_UP_CREATED':
      case 'COUNSELING_SCHEDULED':
        return {
          subject: '📅 Upcoming Counseling Session',
          body: `Follow-up with ${payload.leadName || payload.name || 'Lead'} scheduled at ${payload.scheduledAt}`
        };
      case 'FOLLOW_UP_OVERDUE':
        return {
          subject: '⚠️ Follow-up OVERDUE',
          body: `Missed call with ${payload.leadName || 'Lead'}. Please follow up ASAP!`
        };
      case 'APPLICATION_STARTED':
        return {
          subject: '📝 Application Started',
          body: `Application started for ${payload.name || 'Student'}`
        };
      case 'APPLICATION_SUBMITTED':
        return {
          subject: '📩 Application Submitted',
          body: `Application submitted for ${payload.name || 'Student'}`
        };
      case 'APPLICATION_VERIFIED':
        return {
          subject: '✅ Application Verified',
          body: `Application verified for ${payload.name || 'Student'}`
        };
      case 'APPLICATION_REJECTED':
        return {
          subject: '❌ Application Rejected',
          body: `Application rejected for ${payload.name || 'Student'}. Reason: ${payload.reason || 'N/A'}`
        };
      case 'ADMISSION_CONFIRMED':
        return {
          subject: '🎓 New Admission Confirmed',
          body: `Student ${payload.leadName || 'Student'} confirmed for ${payload.programName || 'Program'}. Enrollment ID: ${payload.enrollmentId || 'N/A'}`
        };
      case 'FEE_PAYMENT_RECEIVED':
      case 'PAYMENT_RECEIVED':
        return {
          subject: '💸 Payment Received',
          body: `Payment of ₹${payload.amount || '0'} received for ${payload.purpose || 'Tuition'}. Transaction ID: ${payload.transactionId || 'N/A'}`
        };
      case 'FEE_DUE_REMINDER':
        return {
          subject: '💰 Fee Due Reminder',
          body: `Friendly reminder: Fee of ₹${payload.amount || '0'} is due soon.`
        };
      case 'DAILY_SUMMARY_TELECALLER':
      case 'DAILY_SUMMARY_COUNSELOR':
        return {
          subject: `📋 Daily Summary - ${payload.date || ''}`,
          body: `Hi ${payload.name || ''}, you have ${payload.count || 0} follow-ups scheduled for today.`
        };
      case 'WEEKLY_FINANCE_REPORT':
        return {
          subject: '📊 Weekly Finance Summary',
          body: `Total collections this week: ₹${payload.amount || 0}. Week: ${payload.week || ''}`
        };
      case 'SYSTEM_BACKUP':
        return {
          subject: '💾 System Backup Complete',
          body: 'The daily database backup has been successfully completed.'
        };
      default:
        return {
          subject: 'Notification',
          body: payload.message || 'You have a new notification.'
        };
    }
  }

  // ─── TEMPLATE RENDERER ────────────────────────────────────────────────────
  private renderTemplate(template: string, data: Record<string, any>): string {
    return template.replace(/\$\{(\w+)\}/g, (_, key) => (data[key] !== undefined ? String(data[key]) : `[${key}]`));
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RULE ENGINE — enqueue notifications based on active rules for a trigger
  // ─────────────────────────────────────────────────────────────────────────────
  async enqueueFromTrigger(opts: {
    tenantId: string;
    trigger: string;
    eventTime: Date;
    leadId?: string;
    recipientId?: string;
    contactInfo?: string;
    payload?: Record<string, any>;
  }): Promise<void> {
    const { tenantId, trigger, eventTime, leadId, recipientId, contactInfo, payload = {} } = opts;

    // Resolve user details if recipientId is present but contactInfo is missing
    let resolvedUser: any = null;
    if (recipientId && !contactInfo) {
      resolvedUser = await (prisma as any).user.findUnique({ where: { id: recipientId } });
    }

    const rules = await (prisma as any).notificationRule.findMany({
      where: { tenantId, trigger, isActive: true },
      include: { template: true },
    });

    if (rules.length === 0) return;

    const rows: any[] = [];

    for (const rule of rules) {
      let resolvedContact = contactInfo;
      let resolvedRecipient = recipientId;

      // Auto-resolve contact for channel if we have the user
      if (!resolvedContact && resolvedUser) {
        if (rule.channel === 'EMAIL') resolvedContact = resolvedUser.email;
        else if (['SMS', 'RCS', 'WHATSAPP'].includes(rule.channel)) resolvedContact = resolvedUser.phone;
      }

      if (rule.channel === 'INTERNAL' && !resolvedRecipient) continue;
      if (['EMAIL', 'SMS', 'RCS', 'WHATSAPP'].includes(rule.channel) && !resolvedContact) continue;


      for (const offsetMinutes of rule.offsets) {
        const scheduledAt = new Date(eventTime.getTime() + offsetMinutes * 60_000);

        // Skip if already passed by more than 1 minute
        if (scheduledAt < new Date(Date.now() - 60_000)) continue;

        let body: string | undefined;
        let subject: string | undefined;

        if (rule.template) {
          body = this.renderTemplate(rule.template.content, payload);
          subject = rule.template.subject
            ? this.renderTemplate(rule.template.subject, payload)
            : undefined;
        }

        rows.push({
          tenantId,
          ruleId: rule.id,
          trigger,
          channel: rule.channel,
          recipientId: resolvedRecipient ?? null,
          contactInfo: resolvedContact ?? null,
          templateId: rule.templateId ?? null,
          templateKey: rule.template?.name ?? null,
          subject: subject ?? null,
          body: body ?? null,
          payload,
          scheduledAt,
          leadId: leadId ?? null,
          status: 'PENDING',
        });
      }
    }

    if (rows.length > 0) {
      await (prisma as any).scheduledNotification.createMany({ data: rows });
      console.log(`[Dispatcher] 📬 Enqueued ${rows.length} notification(s) for trigger: ${trigger}`);
    }
  }

  // ─── MANUAL SCHEDULE ─────────────────────────────────────────────────────
  async scheduleOne(tenantId: string, data: {
    trigger: string;
    channel: string;
    recipientId?: string;
    contactInfo?: string;
    templateId?: string;
    templateKey?: string;
    subject?: string;
    body?: string;
    payload?: Record<string, any>;
    scheduledAt: Date;
    leadId?: string;
  }): Promise<any> {
    return (prisma as any).scheduledNotification.create({
      data: {
        ...data,
        tenantId,
        ruleId: null,
        status: 'PENDING',
        payload: data.payload ?? {},
      },
    });
  }
}

export default new NotificationDispatcherService();
