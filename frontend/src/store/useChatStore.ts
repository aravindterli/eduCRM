import { create } from 'zustand';
import { io, Socket } from 'socket.io-client';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export interface ChatUser {
  id: string;
  name: string;
  email: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  sender: ChatUser;
}

export interface ChatParticipant {
  id: string;
  userId: string;
  lastReadAt: string | null;
  user: ChatUser;
}

export interface ChatConversation {
  id: string;
  tenantId: string;
  name: string | null;
  isGroup: boolean;
  createdAt: string;
  updatedAt: string;
  participants: ChatParticipant[];
  messages: ChatMessage[];
  unreadCount: number;
}

export interface ActiveCall {
  conversationId: string;
  roomName: string;
  displayName: string;
}

export interface CallInvite {
  conversationId: string;
  roomName: string;
  callerName: string;
  callerId: string;
}

interface TypingUser {
  userId: string;
  userName: string;
}

interface ChatState {
  isChatOpen: boolean;
  conversations: ChatConversation[];
  activeConversationId: string | null;
  messages: Record<string, ChatMessage[]>;
  unreadCounts: Record<string, number>;
  typingUsers: Record<string, TypingUser[]>;
  activeCall: ActiveCall | null;
  incomingCall: CallInvite | null;
  tenantUsers: ChatUser[];
  socket: Socket | null;
  isLoading: boolean;

  // Actions
  toggleChat: () => void;
  openChat: () => void;
  closeChat: () => void;
  setActiveConversation: (id: string | null) => void;
  fetchConversations: (token: string) => Promise<void>;
  fetchMessages: (conversationId: string, token: string) => Promise<void>;
  sendMessage: (conversationId: string, content: string, token: string) => Promise<void>;
  markRead: (conversationId: string, token: string) => Promise<void>;
  openDm: (targetUserId: string, token: string) => Promise<void>;
  createGroup: (name: string, memberIds: string[], token: string) => Promise<void>;
  fetchTenantUsers: (token: string) => Promise<void>;
  startCall: (conversationId: string, displayName: string, tenantId: string) => void;
  endCall: () => void;
  acceptCall: (invite: CallInvite, displayName: string) => void;
  dismissCall: () => void;
  initSocket: (userId: string, token: string) => void;
  disconnectSocket: () => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  isChatOpen: false,
  conversations: [],
  activeConversationId: null,
  messages: {},
  unreadCounts: {},
  typingUsers: {},
  activeCall: null,
  incomingCall: null,
  tenantUsers: [],
  socket: null,
  isLoading: false,

  toggleChat: () => set(s => ({ isChatOpen: !s.isChatOpen })),
  openChat: () => set({ isChatOpen: true }),
  closeChat: () => set({ isChatOpen: false, activeConversationId: null }),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  fetchConversations: async (token) => {
    try {
      set({ isLoading: true });
      const res = await fetch(`${API}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data: ChatConversation[] = await res.json();
      const unreadCounts: Record<string, number> = {};
      data.forEach(c => { unreadCounts[c.id] = c.unreadCount; });
      set({ conversations: data, unreadCounts });
    } catch (_) {
    } finally {
      set({ isLoading: false });
    }
  },

  fetchMessages: async (conversationId, token) => {
    try {
      const res = await fetch(`${API}/chat/conversations/${conversationId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data: ChatMessage[] = await res.json();
      set(s => ({ messages: { ...s.messages, [conversationId]: data } }));
    } catch (_) {}
  },

  sendMessage: async (conversationId, content, token) => {
    try {
      const res = await fetch(`${API}/chat/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      if (!res.ok) return;
      // NOTE: Do NOT add message to local state here.
      // The socket 'chat:message' event (emitted by the backend) is the single
      // source of truth for all users including the sender, preventing duplicates.
    } catch (_) {}
  },

  markRead: async (conversationId, token) => {
    try {
      await fetch(`${API}/chat/conversations/${conversationId}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      set(s => ({ unreadCounts: { ...s.unreadCounts, [conversationId]: 0 } }));
    } catch (_) {}
  },

  openDm: async (targetUserId, token) => {
    try {
      const res = await fetch(`${API}/chat/conversations`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'dm', targetUserId })
      });
      if (!res.ok) return;
      const conv: ChatConversation = await res.json();
      set(s => ({
        conversations: [conv, ...s.conversations.filter(c => c.id !== conv.id)],
        activeConversationId: conv.id,
        isChatOpen: true
      }));
      // Join socket room
      const { socket } = get();
      socket?.emit('chat:join', conv.id);
    } catch (_) {}
  },

  createGroup: async (name, memberIds, token) => {
    try {
      const res = await fetch(`${API}/chat/conversations`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'group', name, memberIds })
      });
      if (!res.ok) return;
      const conv: ChatConversation = await res.json();
      set(s => ({
        conversations: [conv, ...s.conversations],
        activeConversationId: conv.id,
        isChatOpen: true
      }));
      const { socket } = get();
      socket?.emit('chat:join', conv.id);
    } catch (_) {}
  },

  fetchTenantUsers: async (token) => {
    try {
      const res = await fetch(`${API}/chat/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      set({ tenantUsers: data });
    } catch (_) {}
  },

  startCall: (conversationId, displayName, tenantId) => {
    const roomName = `centraCRM-${tenantId}-${conversationId}`;
    set({ activeCall: { conversationId, roomName, displayName } });
    // Notify other participants via socket
    const { socket } = get();
    socket?.emit('chat:call-invite', { conversationId, roomName, callerName: displayName });
  },

  endCall: () => {
    const { activeCall, socket } = get();
    if (activeCall) {
      socket?.emit('chat:call-end', { conversationId: activeCall.conversationId });
    }
    set({ activeCall: null });
  },

  acceptCall: (invite, displayName) => {
    set({
      activeCall: {
        conversationId: invite.conversationId,
        roomName: invite.roomName,
        displayName
      },
      incomingCall: null
    });
  },

  dismissCall: () => set({ incomingCall: null }),

  initSocket: (userId, token) => {
    const existingSocket = get().socket;
    if (existingSocket?.connected) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('[Chat Socket] Connected');
    });

    // Real-time message received — single source of truth for all users
    socket.on('chat:message', (msg: ChatMessage) => {
      const { activeConversationId } = get();
      set(s => {
        const existing = s.messages[msg.conversationId] || [];
        // Deduplicate: skip if this message ID is already in the list
        if (existing.some(m => m.id === msg.id)) return s;

        return {
          messages: {
            ...s.messages,
            [msg.conversationId]: [...existing, msg]
          },
          conversations: s.conversations.map(c =>
            c.id === msg.conversationId
              ? { ...c, messages: [msg], updatedAt: msg.createdAt }
              : c
          ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()),
          unreadCounts: {
            ...s.unreadCounts,
            [msg.conversationId]: msg.senderId !== userId && activeConversationId !== msg.conversationId
              ? (s.unreadCounts[msg.conversationId] || 0) + 1
              : s.unreadCounts[msg.conversationId] || 0
          }
        };
      });
    });

    // Typing events
    socket.on('chat:typing', ({ userId: uid, userName, conversationId }: { userId: string; userName: string; conversationId: string }) => {
      set(s => ({
        typingUsers: {
          ...s.typingUsers,
          [conversationId]: [...(s.typingUsers[conversationId] || []).filter(u => u.userId !== uid), { userId: uid, userName }]
        }
      }));
    });

    socket.on('chat:stop-typing', ({ userId: uid, conversationId }: { userId: string; conversationId: string }) => {
      set(s => ({
        typingUsers: {
          ...s.typingUsers,
          [conversationId]: (s.typingUsers[conversationId] || []).filter(u => u.userId !== uid)
        }
      }));
    });

    // Incoming call invite
    socket.on('chat:call-invite', (invite: CallInvite) => {
      set({ incomingCall: invite });
    });

    // Remote call ended
    socket.on('chat:call-end', () => {
      set({ activeCall: null, incomingCall: null });
    });

    socket.on('disconnect', () => {
      console.log('[Chat Socket] Disconnected');
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    socket?.disconnect();
    set({ socket: null });
  }
}));
