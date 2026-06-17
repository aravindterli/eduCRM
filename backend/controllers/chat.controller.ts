import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import ChatService from '../services/chat.service';
// ─── GET /chat/conversations ─────────────────────────────────────────────────
export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const tenantId = req.tenantId!;
    const conversations = await ChatService.getConversations(tenantId, userId);
    res.json(conversations);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// ─── POST /chat/conversations ────────────────────────────────────────────────
// Body: { type: 'dm', targetUserId } or { type: 'group', name, memberIds[] }
export const createConversation = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const tenantId = req.tenantId!;
    const { type, targetUserId, name, memberIds } = req.body;

    let conversation;

    if (type === 'dm') {
      if (!targetUserId) return res.status(400).json({ message: 'targetUserId required for DM' });
      conversation = await ChatService.getOrCreateDm(tenantId, userId, targetUserId);
    } else if (type === 'group') {
      if (!name || !memberIds?.length) return res.status(400).json({ message: 'name and memberIds required for group' });
      // Always include the creator
      const allMembers = Array.from(new Set([userId, ...memberIds]));
      conversation = await ChatService.createGroup(tenantId, name, allMembers);
    } else {
      return res.status(400).json({ message: 'type must be dm or group' });
    }

    res.status(201).json(conversation);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /chat/conversations/:id/messages ────────────────────────────────────
export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const limit = Number(req.query.limit) || 50;
    const before = req.query.before as string | undefined;
    const messages = await ChatService.getMessages(id, userId, limit, before);
    res.json(messages);
  } catch (err: any) {
    res.status(err.message === 'Not a participant of this conversation' ? 403 : 500).json({ message: err.message });
  }
};

// ─── POST /chat/conversations/:id/messages ───────────────────────────────────
export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const tenantId = req.tenantId!;
    const { id } = req.params;
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'content required' });
    const message = await ChatService.sendMessage(id, userId, content.trim(), tenantId);
    res.status(201).json(message);
  } catch (err: any) {
    res.status(err.message === 'Not a participant of this conversation' ? 403 : 500).json({ message: err.message });
  }
};

// ─── PATCH /chat/conversations/:id/read ─────────────────────────────────────
export const markRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    await ChatService.markRead(id, userId);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

// ─── GET /chat/users ─────────────────────────────────────────────────────────
export const getTenantUsers = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const tenantId = req.tenantId!;
    const users = await ChatService.getTenantUsers(tenantId, userId);
    res.json(users);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};
