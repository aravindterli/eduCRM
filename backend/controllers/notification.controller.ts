import { Request, Response } from 'express';
import NotificationService from '../services/notification.service';

export class NotificationController {
  static async getAll(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const tenantId = (req as any).user.tenantId;
      const notifications = await NotificationService.getByUser(tenantId, userId);
      res.json(notifications);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async markRead(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tenantId = (req as any).user.tenantId;
      await NotificationService.markAsRead(tenantId, id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async markAllRead(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const tenantId = (req as any).user.tenantId;
      await NotificationService.markAllRead(tenantId, userId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async clearAll(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;
      const tenantId = (req as any).user.tenantId;
      await NotificationService.clearAll(tenantId, userId);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tenantId = (req as any).user.tenantId;
      await NotificationService.delete(tenantId, id);
      res.json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
