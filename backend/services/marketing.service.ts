import prisma from '../config/prisma';
import { getSocket } from '../src/config/socket';

export class MarketingService {

  // ─── DIRECT CAMPAIGNS ────────────────────────────────────────────────────────

  async createDirectCampaign(tenantId: string, data: any) {
    return await (prisma as any).marketingCampaign.create({
      data: {
        tenantId,
        campaignKind: 'DIRECT',
        name: data.name,
        description: data.description || null,
        channel: data.channels?.join(',') || data.channel || 'EMAIL',
        channels: data.channels || [],
        templateIds: data.templateIds || {},
        templateId: data.templateId || null,
        source: data.source || null,
        audienceFilters: data.audienceFilters || {},
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        type: data.type || 'BROADCAST',
        tags: data.tags || [],
        createdBy: data.createdBy || null,
        status: 'DRAFT',
      },
    });
  }

  async getDirectCampaigns(tenantId: string) {
    return await (prisma as any).marketingCampaign.findMany({
      where: { tenantId, campaignKind: 'DIRECT' },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateDirectCampaign(tenantId: string, campaignId: string, data: any) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Campaign not found');
    if (campaign.status !== 'DRAFT') throw new Error('Only DRAFT campaigns can be edited');

    return await (prisma as any).marketingCampaign.update({
      where: { id: campaignId },
      data: {
        name: data.name ?? campaign.name,
        description: data.description ?? campaign.description,
        channels: data.channels ?? campaign.channels,
        channel: data.channels?.join(',') ?? campaign.channel,
        templateIds: data.templateIds ?? campaign.templateIds,
        templateId: data.templateId ?? campaign.templateId,
        audienceFilters: data.audienceFilters ?? campaign.audienceFilters,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : campaign.scheduledAt,
        type: data.type ?? campaign.type,
        tags: data.tags ?? campaign.tags,
      },
    });
  }

  async deleteDirectCampaign(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Campaign not found');
    if (campaign.status === 'IN_PROGRESS') throw new Error('Cannot delete a campaign that is in progress');
    await (prisma as any).marketingCampaign.delete({ where: { id: campaignId } });
  }

  async previewAudience(tenantId: string, filters: any) {
    const where: any = { tenantId };
    if (filters.stage) where.stage = filters.stage;
    if (filters.location) where.location = { contains: filters.location, mode: 'insensitive' };
    if (filters.leadSource) where.leadSource = filters.leadSource;
    if (filters.campaignId) where.campaignId = filters.campaignId;

    const [count, sample] = await Promise.all([
      prisma.lead.count({ where }),
      prisma.lead.findMany({
        where,
        select: { id: true, name: true, email: true, phone: true, stage: true },
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return { count, sample };
  }

  async resolveAudience(tenantId: string, filters: any) {
    const where: any = { tenantId };
    if (filters.stage) where.stage = filters.stage;
    if (filters.location) where.location = { contains: filters.location, mode: 'insensitive' };
    if (filters.leadSource) where.leadSource = filters.leadSource;
    if (filters.campaignId) where.campaignId = filters.campaignId;

    return await prisma.lead.findMany({
      where,
      select: { id: true, phone: true, email: true, name: true },
    });
  }

  async executeCampaign(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new Error('Campaign not found');
    if (campaign.campaignKind !== 'DIRECT') throw new Error('Use the social publish endpoint for social campaigns');
    if (!['DRAFT', 'SCHEDULED'].includes(campaign.status)) throw new Error('Campaign is already running or completed');

    const leads = await this.resolveAudience(tenantId, campaign.audienceFilters || {});

    // Update campaign with target count and set status to IN_PROGRESS
    await (prisma as any).marketingCampaign.update({
      where: { id: campaignId },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
        targetCount: leads.length,
        sentCount: 0,
        failedCount: 0,
      },
    });

    if (leads.length === 0) {
      await (prisma as any).marketingCampaign.update({
        where: { id: campaignId },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
      return { success: true, message: 'No leads matched the audience filters', count: 0 };
    }

    // Resolve channels — fall back to single channel for backward compat
    const channels: string[] = campaign.channels?.length > 0
      ? campaign.channels
      : [campaign.channel];

    const templateIds: Record<string, string> = campaign.templateIds || {};

    // Bulk-insert ScheduledNotification rows
    const rows: any[] = [];
    for (const lead of leads) {
      for (const channel of channels) {
        const contactInfo = channel === 'EMAIL' ? lead.email : lead.phone;
        if (!contactInfo) continue;

        rows.push({
          tenantId,
          trigger: 'MARKETING_CAMPAIGN',
          channel,
          contactInfo,
          templateId: templateIds[channel] || campaign.templateId || null,
          payload: { name: lead.name },
          scheduledAt: campaign.scheduledAt || new Date(),
          leadId: lead.id,
          marketingCampaignId: campaignId,
          status: 'PENDING',
        });
      }
    }

    await (prisma as any).scheduledNotification.createMany({ data: rows });

    // Emit campaign:started to tenant room via Socket.io
    const io = getSocket();
    if (io) {
      io.to(`tenant:${tenantId}`).emit('campaign:started', {
        campaignId,
        name: campaign.name,
        targetCount: leads.length,
        totalNotifications: rows.length,
      });
    }

    return { success: true, count: leads.length, notifications: rows.length };
  }

  async pauseCampaign(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Campaign not found');
    if (campaign.status !== 'IN_PROGRESS') throw new Error('Only in-progress campaigns can be paused');

    // Cancel all pending notifications for this campaign
    await (prisma as any).scheduledNotification.updateMany({
      where: { marketingCampaignId: campaignId, status: 'PENDING' },
      data: { status: 'CANCELLED' },
    });

    await (prisma as any).marketingCampaign.update({
      where: { id: campaignId },
      data: { status: 'PAUSED' },
    });

    const io = getSocket();
    if (io) {
      io.to(`tenant:${tenantId}`).emit('campaign:paused', { campaignId });
    }

    return { success: true };
  }

  async getCampaignProgress(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({
      where: { id: campaignId },
      select: { targetCount: true, sentCount: true, failedCount: true, status: true, startedAt: true, completedAt: true },
    });
    if (!campaign) throw new Error('Campaign not found');

    const pending = await (prisma as any).scheduledNotification.count({
      where: { marketingCampaignId: campaignId, status: { in: ['PENDING', 'PROCESSING'] } },
    });

    return {
      targeted: campaign.targetCount,
      sent: campaign.sentCount,
      failed: campaign.failedCount,
      pending,
      status: campaign.status,
      startedAt: campaign.startedAt,
      completedAt: campaign.completedAt,
    };
  }

  async getCampaignAnalytics(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign) throw new Error('Campaign not found');

    const [sent, failed, pending, delivered, opened, clicked, converted] = await Promise.all([
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: { in: ['SENT', 'DELIVERED', 'OPENED', 'CLICKED'] }
        }
      }),
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: 'FAILED'
        }
      }),
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: { in: ['PENDING', 'PROCESSING'] }
        }
      }),
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: { in: ['SENT', 'DELIVERED', 'OPENED', 'CLICKED'] }
        }
      }),
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: { in: ['OPENED', 'CLICKED'] }
        }
      }),
      (prisma as any).scheduledNotification.count({
        where: {
          marketingCampaignId: campaignId,
          status: 'CLICKED'
        }
      }),
      prisma.lead.count({ where: { tenantId, marketingCampaignId: campaignId, stage: 'ADMISSION_CONFIRMED' } }),
    ]);

    const total = sent + failed + pending;
    return {
      campaignName: campaign.name,
      status: campaign.status,
      targeted: campaign.targetCount,
      sent, failed, pending, delivered, opened, clicked, converted,
      total,
      deliveryRate: total > 0 ? ((sent / total) * 100).toFixed(1) : '0',
    };
  }

  // ─── SOCIAL CAMPAIGNS ────────────────────────────────────────────────────────

  async createSocialCampaign(tenantId: string, data: any) {
    return await (prisma as any).marketingCampaign.create({
      data: {
        tenantId,
        campaignKind: 'SOCIAL',
        name: data.name,
        description: data.description || null,
        channel: 'SOCIAL',
        socialPlatforms: data.platforms || [],
        socialContent: data.content || {},
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        tags: data.tags || [],
        createdBy: data.createdBy || null,
        status: 'DRAFT',
      },
    });
  }

  async getSocialCampaigns(tenantId: string) {
    return await (prisma as any).marketingCampaign.findMany({
      where: { tenantId, campaignKind: 'SOCIAL' },
      include: { socialAnalytics: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateSocialCampaign(tenantId: string, campaignId: string, data: any) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Campaign not found');
    if (!['DRAFT', 'SCHEDULED'].includes(campaign.status)) throw new Error('Only DRAFT or SCHEDULED campaigns can be edited');

    return await (prisma as any).marketingCampaign.update({
      where: { id: campaignId },
      data: {
        name: data.name ?? campaign.name,
        description: data.description ?? campaign.description,
        socialPlatforms: data.platforms ?? campaign.socialPlatforms,
        socialContent: data.content ?? campaign.socialContent,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : campaign.scheduledAt,
        tags: data.tags ?? campaign.tags,
      },
    });
  }

  async deleteSocialCampaign(tenantId: string, campaignId: string) {
    const campaign = await (prisma as any).marketingCampaign.findUnique({ where: { id: campaignId } });
    if (!campaign || campaign.tenantId !== tenantId) throw new Error('Campaign not found');
    if (campaign.status === 'IN_PROGRESS') throw new Error('Cannot delete an in-progress campaign');
    await (prisma as any).marketingCampaign.delete({ where: { id: campaignId } });
  }

  // getCampaigns kept for backward compatibility
  async getCampaigns(tenantId: string) {
    return await (prisma as any).marketingCampaign.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export default new MarketingService();
