import prisma from '../config/prisma';
import { getIO } from '../src/config/socket';

export class ChatService {
  // ─── Get or Create a Direct Message Conversation ────────────────────────
  async getOrCreateDm(tenantId: string, userAId: string, userBId: string) {
    // Look for an existing DM between exactly these two users in this tenant
    const existing = await prisma.chatConversation.findFirst({
      where: {
        tenantId,
        isGroup: false,
        participants: {
          every: {
            userId: { in: [userAId, userBId] }
          }
        }
      },
      include: {
        participants: { include: { user: { select: { id: true, name: true, email: true } } } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        }
      }
    });

    // Extra check: make sure it has exactly 2 participants (both users)
    if (existing) {
      const ids = existing.participants.map(p => p.userId);
      if (ids.includes(userAId) && ids.includes(userBId) && ids.length === 2) {
        return existing;
      }
    }

    // Create new DM
    const conversation = await prisma.chatConversation.create({
      data: {
        tenantId,
        isGroup: false,
        participants: {
          create: [
            { userId: userAId },
            { userId: userBId },
          ]
        }
      },
      include: {
        participants: { include: { user: { select: { id: true, name: true, email: true } } } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        }
      }
    });

    return conversation;
  }

  // ─── Create a Group Chat ─────────────────────────────────────────────────
  async createGroup(tenantId: string, name: string, memberIds: string[]) {
    const conversation = await prisma.chatConversation.create({
      data: {
        tenantId,
        name,
        isGroup: true,
        participants: {
          create: memberIds.map(userId => ({ userId }))
        }
      },
      include: {
        participants: { include: { user: { select: { id: true, name: true, email: true } } } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        }
      }
    });

    return conversation;
  }

  // ─── Get all conversations for a user with unread counts ─────────────────
  async getConversations(tenantId: string, userId: string) {
    const conversations = await prisma.chatConversation.findMany({
      where: {
        tenantId,
        participants: { some: { userId } }
      },
      include: {
        participants: {
          include: { user: { select: { id: true, name: true, email: true } } }
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    // Compute unread count per conversation
    const result = await Promise.all(conversations.map(async (conv) => {
      const myParticipant = conv.participants.find(p => p.userId === userId);
      const lastReadAt = myParticipant?.lastReadAt;

      const unreadCount = lastReadAt
        ? await prisma.chatMessage.count({
            where: {
              conversationId: conv.id,
              createdAt: { gt: lastReadAt },
              senderId: { not: userId }
            }
          })
        : await prisma.chatMessage.count({
            where: {
              conversationId: conv.id,
              senderId: { not: userId }
            }
          });

      return { ...conv, unreadCount };
    }));

    return result;
  }

  // ─── Get Messages (paginated) ────────────────────────────────────────────
  async getMessages(conversationId: string, userId: string, limit = 50, before?: string) {
    // Verify user is participant
    const participant = await prisma.chatParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId } }
    });
    if (!participant) throw new Error('Not a participant of this conversation');

    const messages = await prisma.chatMessage.findMany({
      where: {
        conversationId,
        ...(before ? { createdAt: { lt: new Date(before) } } : {})
      },
      include: {
        sender: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return messages.reverse();
  }

  // ─── Send a Message ──────────────────────────────────────────────────────
  async sendMessage(conversationId: string, senderId: string, content: string, tenantId: string) {
    // Verify sender is participant
    const participant = await prisma.chatParticipant.findUnique({
      where: { conversationId_userId: { conversationId, userId: senderId } }
    });
    if (!participant) throw new Error('Not a participant of this conversation');

    const message = await prisma.chatMessage.create({
      data: { conversationId, senderId, content, tenantId },
      include: {
        sender: { select: { id: true, name: true, email: true } }
      }
    });

    // Bump updatedAt on conversation
    await prisma.chatConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() }
    });

    // Emit to all participants in this conversation room via Socket.io
    try {
      const io = getIO();
      io.to(`chat:${conversationId}`).emit('chat:message', message);
    } catch (_) {
      // Socket not yet initialized in some edge cases — safe to ignore
    }

    return message;
  }

  // ─── Mark Conversation as Read ───────────────────────────────────────────
  async markRead(conversationId: string, userId: string) {
    await prisma.chatParticipant.update({
      where: { conversationId_userId: { conversationId, userId } },
      data: { lastReadAt: new Date() }
    });
  }

  // ─── Get Tenant Users (for starting new chats) ───────────────────────────
  async getTenantUsers(tenantId: string, excludeUserId: string) {
    const users = await prisma.user.findMany({
      where: { tenantId, id: { not: excludeUserId } },
      select: { id: true, name: true, email: true, role: { select: { name: true } } },
      orderBy: { name: 'asc' }
    });
    return users;
  }
}

export default new ChatService();
