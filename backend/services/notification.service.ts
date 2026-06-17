import prisma from '../config/prisma';
import { emitToUser } from '../src/config/socket';

class NotificationService {
  async create(tenantId: string | null | undefined, data: {
    userId: string;
    title: string;
    message: string;
    type?: string;
    taskId?: string;
    leadId?: string;
    scheduledAt?: Date;
  }) {
    let resolvedTenantId = tenantId;
    if (!resolvedTenantId) {
      const user = await prisma.user.findUnique({ where: { id: data.userId } });
      resolvedTenantId = user?.tenantId;
    }

    if (!resolvedTenantId) {
      console.warn(`[NotificationService] Cannot create notification for user ${data.userId} because tenantId is null`);
      return null;
    }

    const notification = await prisma.notification.create({
      data: {
        ...data,
        tenantId: resolvedTenantId,
        isRead: false
      }
    });

    // PUSH via WebSocket
    emitToUser(data.userId, 'new-notification', notification);

    return notification;
  }

  async getByUser(tenantId: string | null | undefined, userId: string, limit = 50) {
    const where: any = { userId };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit
    });
  }

  async markAsRead(tenantId: string | null | undefined, id: string) {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return prisma.notification.updateMany({
      where,
      data: { isRead: true }
    });
  }

  async markAllRead(tenantId: string | null | undefined, userId: string) {
    const where: any = { userId, isRead: false };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return prisma.notification.updateMany({
      where,
      data: { isRead: true }
    });
  }

  async delete(tenantId: string | null | undefined, id: string) {
    const where: any = { id };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return prisma.notification.deleteMany({
      where
    });
  }

  async clearAll(tenantId: string | null | undefined, userId: string) {
    const where: any = { userId };
    if (tenantId) {
      where.tenantId = tenantId;
    }
    return prisma.notification.deleteMany({
      where
    });
  }
}

export default new NotificationService();
