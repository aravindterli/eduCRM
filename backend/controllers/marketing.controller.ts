import { Request, Response } from 'express';
import MarketingService from '../services/marketing.service';
import SocialService from '../services/social.service';
import prisma from '../config/prisma';

// ─── DIRECT CAMPAIGNS ──────────────────────────────────────────────────────────

export const createDirectCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await MarketingService.createDirectCampaign(tenantId, {
      ...req.body,
      createdBy: (req as any).user?.id,
    });
    res.status(201).json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getDirectCampaigns = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaigns = await MarketingService.getDirectCampaigns(tenantId);
    res.json(campaigns);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateDirectCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await MarketingService.updateDirectCampaign(tenantId, req.params.id, req.body);
    res.json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteDirectCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    await MarketingService.deleteDirectCampaign(tenantId, req.params.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const executeCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await MarketingService.executeCampaign(tenantId, req.params.id);
    res.status(202).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const pauseCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await MarketingService.pauseCampaign(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getCampaignProgress = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const progress = await MarketingService.getCampaignProgress(tenantId, req.params.id);
    res.json(progress);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAnalytics = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const analytics = await MarketingService.getCampaignAnalytics(tenantId, req.params.id);
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const previewAudience = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const preview = await MarketingService.previewAudience(tenantId, req.body);
    res.json(preview);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// Backward compat — returns all campaigns (both kinds)
export const getCampaigns = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaigns = await MarketingService.getCampaigns(tenantId);
    res.json(campaigns);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// ─── SOCIAL CAMPAIGNS ──────────────────────────────────────────────────────────

export const createSocialCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await MarketingService.createSocialCampaign(tenantId, {
      ...req.body,
      createdBy: (req as any).user?.id,
    });
    res.status(201).json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getSocialCampaigns = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaigns = await MarketingService.getSocialCampaigns(tenantId);
    res.json(campaigns);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSocialCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await MarketingService.updateSocialCampaign(tenantId, req.params.id, req.body);
    res.json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteSocialCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    await MarketingService.deleteSocialCampaign(tenantId, req.params.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const publishSocialCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await SocialService.executeSocialCampaign(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getSocialAnalytics = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const analytics = await SocialService.getSocialAnalytics(tenantId, req.params.id);
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const syncSocialAnalytics = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    await SocialService.syncCampaignAnalytics(tenantId, req.params.id);
    const analytics = await SocialService.getSocialAnalytics(tenantId, req.params.id);
    res.json(analytics);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const trackOpen = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    console.log(`[Tracking] Email open event received for notification ID: ${id}`);

    const notification = await (prisma as any).scheduledNotification.findUnique({
      where: { id },
    });

    if (notification) {
      const shouldUpdate = !['OPENED', 'CLICKED'].includes(notification.status);
      if (shouldUpdate) {
        await (prisma as any).scheduledNotification.update({
          where: { id },
          data: {
            status: 'OPENED',
            openedAt: new Date(),
            deliveredAt: notification.deliveredAt || new Date(),
          },
        });
        console.log(`[Tracking] Notification ${id} marked as OPENED`);
      }
    }
  } catch (error: any) {
    console.error(`[Tracking] Error tracking open for ID ${req.params.id}:`, error.message);
  }

  const pixel = Buffer.from(
    'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
    'base64'
  );
  res.writeHead(200, {
    'Content-Type': 'image/gif',
    'Content-Length': pixel.length,
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
  });
  return res.end(pixel);
};

export const trackClick = async (req: Request, res: Response) => {
  const { id } = req.params;
  const targetUrl = req.query.url as string;
  console.log(`[Tracking] Link click event received for notification ID: ${id}, redirecting to: ${targetUrl}`);

  try {
    if (id) {
      const notification = await (prisma as any).scheduledNotification.findUnique({
        where: { id },
      });

      if (notification) {
        const shouldUpdate = notification.status !== 'CLICKED';
        if (shouldUpdate) {
          await (prisma as any).scheduledNotification.update({
            where: { id },
            data: {
              status: 'CLICKED',
              clickedAt: new Date(),
              openedAt: notification.openedAt || new Date(),
              deliveredAt: notification.deliveredAt || notification.openedAt || new Date(),
            },
          });
          console.log(`[Tracking] Notification ${id} marked as CLICKED`);
        }
      }
    }
  } catch (error: any) {
    console.error(`[Tracking] Error tracking click for ID ${id}:`, error.message);
  }

  if (targetUrl) {
    return res.redirect(targetUrl);
  } else {
    return res.status(400).send('Invalid redirect URL');
  }
};
