import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import prisma from '../../config/prisma';

let io: Server;

export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.on('connection', async (socket) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      console.log('[Socket] Connection rejected: No token');
      socket.disconnect();
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const userId = decoded.id;

      // Join private user room (used for notifications)
      socket.join(userId);

      // Join tenant room (used for campaign progress broadcasts)
      if (decoded.tenantId) {
        socket.join(`tenant:${decoded.tenantId}`);
        console.log(`[Socket] User ${userId} joined tenant room: tenant:${decoded.tenantId}`);
      }

      console.log(`[Socket] User ${userId} connected and joined room`);

      // ── Chat: join all conversation rooms this user belongs to ─────────
      try {
        const participations = await prisma.chatParticipant.findMany({
          where: { userId },
          select: { conversationId: true }
        });
        for (const p of participations) {
          socket.join(`chat:${p.conversationId}`);
        }
        console.log(`[Socket] User ${userId} joined ${participations.length} chat rooms`);
      } catch (err) {
        console.error('[Socket] Failed to join chat rooms:', err);
      }

      // ── Chat: join a new conversation room dynamically ──────────────────
      socket.on('chat:join', (conversationId: string) => {
        socket.join(`chat:${conversationId}`);
      });

      // ── Chat: typing indicator ──────────────────────────────────────────
      socket.on('chat:typing', ({ conversationId, userName }: { conversationId: string; userName: string }) => {
        socket.to(`chat:${conversationId}`).emit('chat:typing', { userId, userName, conversationId });
      });

      // ── Chat: stop typing ───────────────────────────────────────────────
      socket.on('chat:stop-typing', ({ conversationId }: { conversationId: string }) => {
        socket.to(`chat:${conversationId}`).emit('chat:stop-typing', { userId, conversationId });
      });

      // ── Chat: call invite ───────────────────────────────────────────────
      socket.on('chat:call-invite', ({ conversationId, roomName, callerName }: { conversationId: string; roomName: string; callerName: string }) => {
        socket.to(`chat:${conversationId}`).emit('chat:call-invite', {
          conversationId,
          roomName,
          callerName,
          callerId: userId
        });
      });

      // ── Chat: call end ──────────────────────────────────────────────────
      socket.on('chat:call-end', ({ conversationId }: { conversationId: string }) => {
        socket.to(`chat:${conversationId}`).emit('chat:call-end', { conversationId });
      });

      socket.on('disconnect', () => {
        console.log(`[Socket] User ${userId} disconnected`);
      });
    } catch (err) {
      console.log('[Socket] Connection rejected: Invalid token');
      socket.disconnect();
    }
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

export const emitToUser = (userId: string, event: string, data: any) => {
  if (io) {
    io.to(userId).emit(event, data);
  }
};

/** Null-safe socket accessor — returns null instead of throwing if not yet initialized */
export const getSocket = (): Server | null => io ?? null;
