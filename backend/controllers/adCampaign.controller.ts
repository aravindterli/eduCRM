import { Request, Response } from 'express';
import AdCampaignService from '../services/adCampaign.service';

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export const createAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await AdCampaignService.createAdCampaign(tenantId, {
      ...req.body,
      createdBy: (req as any).user?.id,
    });
    res.status(201).json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getAdCampaigns = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaigns = await AdCampaignService.getAdCampaigns(tenantId, {
      platform: req.query.platform as string,
      status: req.query.status as string,
      search: req.query.search as string,
    });
    res.json(campaigns);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdCampaignById = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await AdCampaignService.getAdCampaignById(tenantId, req.params.id);
    res.json(campaign);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};

export const updateAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const campaign = await AdCampaignService.updateAdCampaign(tenantId, req.params.id, req.body);
    res.json(campaign);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    await AdCampaignService.deleteAdCampaign(tenantId, req.params.id);
    res.status(204).send();
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

// ─── PUSH & PAUSE ─────────────────────────────────────────────────────────────

export const pushAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await AdCampaignService.pushAdCampaign(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const pauseAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await AdCampaignService.pauseAdCampaign(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const resumeAdCampaign = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await AdCampaignService.resumeAdCampaign(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};


// ─── METRICS ──────────────────────────────────────────────────────────────────

export const syncAdMetrics = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await AdCampaignService.syncMetrics(tenantId, req.params.id);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getAdsSummary = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const summary = await AdCampaignService.getAdsSummary(tenantId);
    res.json(summary);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addAdVariant = async (req: Request, res: Response) => {
  try {
    const tenantId = (req as any).user?.tenantId;
    if (!tenantId) return res.status(401).json({ message: 'Tenant ID not found' });
    const result = await AdCampaignService.addAdVariant(tenantId, req.params.id, req.body);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

