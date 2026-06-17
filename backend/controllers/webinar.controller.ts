import { Request, Response } from 'express';
import WebinarService from '../services/webinar.service';
import { AuthRequest } from '../middleware/auth';

export const createWebinar = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const webinar = await WebinarService.createWebinar({
      ...req.body,
      tenantId: authReq.tenantId,
    });
    res.status(201).json(webinar);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateWebinar = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const webinar = await WebinarService.updateWebinar(req.params.id, req.body, authReq.tenantId);
    res.json(webinar);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteWebinar = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    await WebinarService.deleteWebinar(req.params.id, authReq.tenantId);
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const registerLead = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const reg = await WebinarService.registerLead(req.params.id, req.body.leadId, authReq.tenantId);
    res.status(201).json(reg);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const getWebinars = async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const webinars = await WebinarService.getWebinars(authReq.tenantId);
    res.json(webinars);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getWebinarPublic = async (req: Request, res: Response) => {
  try {
    const webinar = await WebinarService.getWebinarById(req.params.id);
    if (!webinar) {
      return res.status(404).json({ message: 'Webinar not found' });
    }
    res.json(webinar);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const registerLeadPublic = async (req: Request, res: Response) => {
  try {
    const result = await WebinarService.registerLeadPublic(req.params.id, req.body);
    res.status(201).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const zoomWebhook = async (req: Request, res: Response) => {
  try {
    const { event, payload } = req.body;
    console.log(`[Zoom][Webhook] Received event: ${event}`);

    // Zoom url verification challenge
    if (event === 'endpoint.url_validation') {
      const crypto = require('crypto');
      const plainToken = payload.plainToken;
      const secretToken = process.env.ZOOM_SECRET_TOKEN || 'zoom_secret_token_here';
      const hashForValidation = crypto
        .createHmac('sha256', secretToken)
        .update(plainToken)
        .digest('hex');

      return res.json({
        plainToken: plainToken,
        encryptedToken: hashForValidation
      });
    }

    if (event === 'webinar.registration_created') {
      const registrant = payload.object?.registrant;
      if (registrant) {
        console.log(`[Zoom][Webhook] Registrant created: ${registrant.email}`);
      }
    }

    res.json({ success: true });
  } catch (error: any) {
    console.error('[Zoom][Webhook] Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

const parseDescription = (descString: string | null) => {
  try {
    if (descString && descString.trim().startsWith('{')) {
      return JSON.parse(descString);
    }
  } catch (e) {}
  return { text: descString || '', duration: '60 minutes' };
};

export const markAttendancePublic = async (req: Request, res: Response) => {
  try {
    const { registrationId } = req.params;
    
    // 1. Fetch the registration first
    const prisma = require('../config/prisma').default;
    const registration = await prisma.webinarRegistration.findUnique({
      where: { id: registrationId },
      include: { webinar: true }
    });
    
    if (!registration || !registration.webinar) {
      return res.status(404).json({ message: 'Webinar registration not found' });
    }
    
    const webinar = registration.webinar;
    const webinarTime = new Date(webinar.date);
    const now = new Date();
    
    // Allow joining up to 30 minutes early
    const allowedJoinTime = new Date(webinarTime.getTime() - 30 * 60 * 1000);
    
    if (now < allowedJoinTime) {
      const formattedDate = webinarTime.toLocaleString('en-IN', {
        dateStyle: 'long',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata'
      });
      return res.status(400).json({
        notStarted: true,
        message: `This webinar is scheduled for ${formattedDate}. You can join up to 30 minutes before the start time.`
      });
    }
    
    // Check if concluded (webinar date + duration + 1 hour buffer)
    const parsedDesc = parseDescription(webinar.description);
    const durationMin = parseInt(parsedDesc.duration) || 60;
    const bufferEndTime = new Date(webinarTime.getTime() + (durationMin + 60) * 60 * 1000);
    
    if (now > bufferEndTime) {
      return res.status(400).json({
        concluded: true,
        message: 'This webinar has already concluded. Thank you for your interest!'
      });
    }
    
    // 2. Mark attendance and return Jitsi meeting URL
    const updated = await WebinarService.trackAttendance(registrationId, true);
    res.json({ meetingUrl: (updated as any).webinar?.meetingUrl });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

