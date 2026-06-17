'use client';

import React, { useEffect, useState } from 'react';
import { X, Plus, MessageSquare, Users, Search } from 'lucide-react';
import { useChatStore, ChatConversation } from '@/store/useChatStore';
import { useAuthStore } from '@/store/auth.store';
import { ChatWindow } from './ChatWindow';
import { NewChatModal } from './NewChatModal';

const avatarColors = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-pink-500', 'bg-indigo-500', 'bg-rose-500'
];
const getColor = (name: string) => avatarColors[name.charCodeAt(0) % avatarColors.length];
const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const formatRelativeTime = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'now';
  if (diffMins < 60) return `${diffMins}m`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export const ChatPanel: React.FC = () => {
  const { token, user } = useAuthStore();
  const {
    isChatOpen,
    closeChat,
    conversations,
    fetchConversations,
    activeConversationId,
    setActiveConversation,
    unreadCounts,
    isLoading
  } = useChatStore();

  const [showNewChat, setShowNewChat] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (isChatOpen && token) {
      fetchConversations(token);
    }
  }, [isChatOpen, token]);

  const activeConversation = conversations.find(c => c.id === activeConversationId) || null;

  const getConvDisplayName = (conv: ChatConversation) => {
    if (conv.isGroup) return conv.name || 'Group';
    const other = conv.participants.find(p => p.userId !== user?.id);
    return other?.user.name || 'Unknown';
  };

  const filtered = conversations.filter(c =>
    getConvDisplayName(c).toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  if (!isChatOpen) return null;

  return (
    <>
      {/* Backdrop (subtle) */}
      <div
        className="fixed inset-0 z-[90] bg-black/10"
        onClick={closeChat}
      />

      {/* Chat Panel */}
      <div className="fixed right-0 top-0 h-screen w-[360px] bg-white border-l border-gray-100 shadow-2xl z-[100] flex flex-col animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={16} className="text-gray-900" />
              <h2 className="text-sm font-bold text-gray-900">Team Chat</h2>
              {totalUnread > 0 && (
                <span className="bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {totalUnread > 99 ? '99+' : totalUnread}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={closeChat}
                className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                title="Close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* Search */}
          {!activeConversationId && (
            <div className="relative">
              <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 placeholder:text-gray-400"
              />
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col relative">
          {activeConversation ? (
            // ── Chat Window ──
            <ChatWindow
              conversation={activeConversation}
              onBack={() => setActiveConversation(null)}
            />
          ) : (
            // ── Conversation List ──
            <>
              <div className="flex-1 overflow-y-auto">
                {isLoading && (
                  <div className="flex items-center justify-center py-10">
                    <div className="w-5 h-5 border-2 border-gray-200 border-t-gray-700 rounded-full animate-spin" />
                  </div>
                )}

                {!isLoading && filtered.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                      <MessageSquare size={24} className="text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-600">
                      {search ? 'No results found' : 'No conversations yet'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {search ? 'Try a different search' : 'Click the button below to start chatting with a teammate'}
                    </p>
                  </div>
                )}

                {!isLoading && filtered.map(conv => {
                  const displayName = getConvDisplayName(conv);
                  const lastMsg = conv.messages?.[0];
                  const unread = unreadCounts[conv.id] || 0;

                  return (
                    <button
                      key={conv.id}
                      onClick={() => setActiveConversation(conv.id)}
                      className={`w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all hover:bg-gray-50 border-b border-gray-50 ${unread > 0 ? 'bg-blue-50/30' : ''}`}
                    >
                      {/* Avatar */}
                      {conv.isGroup ? (
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                          <Users size={16} className="text-gray-500" />
                        </div>
                      ) : (
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${getColor(displayName)}`}>
                          {getInitials(displayName)}
                        </div>
                      )}

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`text-sm truncate ${unread > 0 ? 'font-bold text-gray-900' : 'font-semibold text-gray-700'}`}>
                            {displayName}
                          </p>
                          <span className="text-[10px] text-gray-400 shrink-0 ml-2">
                            {lastMsg ? formatRelativeTime(lastMsg.createdAt) : formatRelativeTime(conv.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className={`text-xs truncate ${unread > 0 ? 'text-gray-600 font-medium' : 'text-gray-400'}`}>
                            {lastMsg
                              ? `${lastMsg.senderId === user?.id ? 'You: ' : ''}${lastMsg.content}`
                              : 'No messages yet'}
                          </p>
                          {unread > 0 && (
                            <span className="bg-gray-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center shrink-0 ml-2">
                              {unread > 99 ? '99+' : unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Floating Action Button (FAB) */}
              <button
                onClick={() => setShowNewChat(true)}
                className="absolute bottom-6 right-6 w-12 h-12 flex items-center justify-center rounded-full bg-[#1A1A1A] hover:bg-black text-white shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200 z-10 group"
                title="New Chat"
              >
                <Plus size={22} className="transition-transform duration-300 group-hover:rotate-90 text-white" />
              </button>
            </>
          )}
        </div>
      </div>

      {showNewChat && (
        <NewChatModal onClose={() => setShowNewChat(false)} />
      )}
    </>
  );
};
