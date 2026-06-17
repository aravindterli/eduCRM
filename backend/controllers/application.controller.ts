import { Request, Response } from 'express';
import ApplicationService from '../services/application.service';

export const createApplication = async (req: Request, res: Response) => {
  try {
    const app = await ApplicationService.createApplication({ ...req.body, tenantId: (req as any).user?.tenantId });
    res.status(201).json(app);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStatus = async (req: Request, res: Response) => {
  try {
    const userReq = req as any;
    const app = await ApplicationService.updateStatus(
      req.params.id,
      req.body.status,
      req.body.reason,
      userReq.user?.id,
      userReq.user?.role
    );
    res.json(app);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getApplications = async (req: Request, res: Response) => {
  try {
    const userReq = req as any;
    const tenantId = userReq.user?.tenantId;
    const apps = await ApplicationService.getAllApplications(tenantId, userReq.user?.id, userReq.user?.role);
    res.json(apps);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const confirmAdmission = async (req: Request, res: Response) => {
  try {
    const userReq = req as any;
    const admission = await ApplicationService.confirmAdmission(req.params.id, userReq.user?.id, userReq.user?.role);
    res.status(201).json(admission);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const uploadDocument = async (req: Request, res: Response) => {
  try {
    const userReq = req as any;
    const doc = await ApplicationService.uploadDocument(req.params.id, req.body, userReq.user?.id, userReq.user?.role);
    res.status(201).json(doc);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getAdmissionLetter = async (req: Request, res: Response) => {
  try {
    const userReq = req as any;
    const result = await ApplicationService.getAdmissionLetter(req.params.id, userReq.user?.id, userReq.user?.role);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getPublicApplicationDetails = async (req: Request, res: Response) => {
  try {
    const details = await ApplicationService.getPublicApplicationDetails(req.params.id);
    res.json(details);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};
