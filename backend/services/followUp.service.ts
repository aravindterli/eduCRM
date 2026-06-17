import prisma from '../config/prisma';
import CommunicationService from './communication.service';
import NotificationDispatcher from './notificationDispatcher.service';

const JITSI_DOMAIN = process.env.JITSI_DOMAIN || 'meet.jit.si';

/** generate a url-safe slug from a uuid */
function makeRoomSlug(id: string): string {
  return 'centracrm-' + id.replace(/-/g, '').slice(0, 12);
}

export class FollowUpService {
  async createFollowUp(leadId: string, data: any, userId: string) {
    const scheduledAt = new Date(data.scheduledAt);

    const leadRecord = await prisma.lead.findUnique({
      where: { id: leadId },
      select: { tenantId: true }
    });
    if (!leadRecord) throw new Error('Lead not found');
    const tenantId = leadRecord.tenantId;

    // 1. create the follow-up first so we have an id for the room slug
    const followUp = await prisma.followUp.create({
      data: {
        leadId,
        tenantId,
        assignedId: data.assignedId || userId,
        createdById: userId,
        notes: data.notes,
        scheduledAt,
      },
      include: {
        lead: { select: { id: true, name: true, phone: true, stage: true, email: true, tenantId: true } },
        assignedTo: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
      },
    });

    // 2. generate jitsi room url and persist it only if type is MEETING
    if (data.type === 'MEETING') {
      const meetingUrl = `https://${JITSI_DOMAIN}/${makeRoomSlug(followUp.id)}`;
      const updated = await prisma.followUp.update({
        where: { id: followUp.id },
        data: { meetingUrl } as any,
        include: {
          lead: { select: { id: true, name: true, phone: true, stage: true, email: true, tenantId: true } },
          assignedTo: { select: { id: true, name: true } },
          createdBy: { select: { id: true, name: true } },
        },
      });

      // Synchronize meeting to Google Calendar in background
      this.syncFollowUpToGoogleCalendar(tenantId, updated).catch((err) => {
        console.error('[Google Calendar Sync] Background error:', err.message);
      });

      // Triggers handle the invite/reminders for meetings via FOLLOW_UP_CREATED
      this.fireFollowUpTriggers(updated).catch(() => {});
      return updated;
    }


    // Fire triggers for non-meeting follow-ups too
    this.fireFollowUpTriggers(followUp).catch(() => {});
    return followUp;
  }

  // Fire dispatcher after follow-up is created
  private async fireFollowUpTriggers(followUp: any) {
    const tenantId = followUp.tenantId;
    const lead = followUp.lead;
    const assignedTo = (followUp as any).assignedTo;
    const scheduledAt = new Date(followUp.scheduledAt);

    // Determine the trigger key based on lead stage
    const trigger = lead?.stage === 'MEETING SCHEDULED' ? 'COUNSELING_SCHEDULED' : 'FOLLOW_UP_CREATED';

    // T2/T3/C3/C4: Remind the assigned user (telecaller/counselor) before the call/session
    if (assignedTo) {
      NotificationDispatcher.enqueueFromTrigger({
        tenantId,
        trigger,
        eventTime: scheduledAt, // offsets apply from this time (e.g. -10, -30 mins)
        leadId: lead?.id,
        recipientId: assignedTo.id,
        contactInfo: assignedTo.email,
        payload: {
          name: assignedTo.name,
          leadName: lead?.name || 'Lead',
          scheduledAt: scheduledAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          notes: followUp.notes || '',
          meetingUrl: followUp.meetingUrl || '',
        },
      }).catch(() => {});
    }

    // L3/L4: Remind the lead (external) about the call/session
    if (lead?.phone || lead?.email) {
      NotificationDispatcher.enqueueFromTrigger({
        tenantId,
        trigger,
        eventTime: scheduledAt,
        leadId: lead.id,
        contactInfo: lead.email || lead.phone,
        payload: {
          name: lead.name,
          scheduledAt: scheduledAt.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
          notes: followUp.notes || '',
          meetingUrl: followUp.meetingUrl || '',
        },
      }).catch(() => {});
    }
  }


  async getFollowUpsByLead(leadId: string) {
    return await prisma.followUp.findMany({
      where: { leadId },
      orderBy: { scheduledAt: 'desc' },
      include: { 
        lead: { 
          include: {
            notes: { include: { assignedTo: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
            communicationLogs: { orderBy: { timestamp: 'desc' } },
            counselingLogs: { include: { assignedTo: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
            webinarRegistrations: { include: { webinar: true } },
            application: { include: { documents: true } }
          }
        } 
      },
    });
  }

  async getUpcomingFollowUps(userId?: string, includeCompleted: boolean = false) {
    return await prisma.followUp.findMany({
      where: { 
        ...(includeCompleted ? {} : { completedAt: null }),
        ...(userId && { assignedId: userId })
      },
      orderBy: { scheduledAt: 'asc' },
      include: { 
        lead: { 
          include: {
            notes: { include: { assignedTo: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
            communicationLogs: { orderBy: { timestamp: 'desc' } },
            counselingLogs: { include: { assignedTo: { select: { name: true } } }, orderBy: { createdAt: 'desc' } },
            webinarRegistrations: { include: { webinar: true } },
            application: { include: { documents: true } }
          }
        },
        createdBy: { select: { id: true, name: true } }
      },
    });
  }

  async completeFollowUp(id: string) {
    return await prisma.followUp.update({
      where: { id },
      data: { completedAt: new Date() },
      include: { lead: { select: { id: true, name: true, phone: true, stage: true } } },
    });
  }

  async updateFollowUp(id: string, data: { notes?: string; scheduledAt?: string }) {
    return await prisma.followUp.update({
      where: { id },
      data: {
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.scheduledAt && { scheduledAt: new Date(data.scheduledAt) }),
      },
      include: { lead: { select: { id: true, name: true, phone: true, stage: true } } },
    });
  }

  private async getFreshAccessToken(tenantId: string): Promise<string> {
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      select: { config: true }
    });
    const config = (tenant?.config as any) || {};
    const gc = config.googlecalendar || config.googleCalendar || {};

    if (!gc.accessToken) {
      throw new Error('Google Calendar is not connected.');
    }

    if (gc.expiresAt && gc.expiresAt - 5 * 60 * 1000 < Date.now() && gc.refreshToken) {
      console.log(`[Google Calendar] Refreshing token for tenant ${tenantId}...`);
      const axios = require('axios');
      const response = await axios.post('https://oauth2.googleapis.com/token', {
        client_id: gc.clientId,
        client_secret: gc.clientSecret,
        refresh_token: gc.refreshToken,
        grant_type: 'refresh_token'
      });

      const { access_token, expires_in } = response.data;
      
      const updatedConfig = {
        ...config,
        googlecalendar: {
          ...gc,
          accessToken: access_token,
          expiresAt: Date.now() + expires_in * 1000
        }
      };

      await prisma.tenant.update({
        where: { id: tenantId },
        data: { config: updatedConfig }
      });
      
      const { invalidateConnectorCache } = require('../utils/connectorCredentials');
      invalidateConnectorCache(tenantId);

      return access_token;
    }

    return gc.accessToken;
  }

  private async syncFollowUpToGoogleCalendar(tenantId: string, followUp: any) {
    try {
      const accessToken = await this.getFreshAccessToken(tenantId);
      const axios = require('axios');
      
      const scheduledAt = new Date(followUp.scheduledAt);
      const endAt = new Date(scheduledAt.getTime() + 30 * 60 * 1000); // Default 30 minute duration

      const description = `${followUp.notes || ''}${followUp.meetingUrl ? '\n\nJoin Meeting: ' + followUp.meetingUrl : ''}`;

      const eventPayload: any = {
        summary: `Counseling Meeting with ${followUp.lead?.name || 'Lead'}`,
        description: description,
        start: {
          dateTime: scheduledAt.toISOString(),
          timeZone: 'UTC'
        },
        end: {
          dateTime: endAt.toISOString(),
          timeZone: 'UTC'
        }
      };

      if (followUp.lead?.email) {
        eventPayload.attendees = [
          { email: followUp.lead.email }
        ];
      }

      console.log(`[Google Calendar] Creating event for tenant ${tenantId}...`);
      const gcRes = await axios.post(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events',
        eventPayload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`[Google Calendar] Event successfully created: ${gcRes.data.htmlLink}`);
    } catch (err: any) {
      const errDetails = err.response?.data ? JSON.stringify(err.response.data) : err.message;
      console.warn('[Google Calendar Sync] Failed to create event:', errDetails);
    }
  }
}

export default new FollowUpService();
