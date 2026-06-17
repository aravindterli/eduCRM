'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send, Phone, Users, Info } from 'lucide-react';
import { useChatStore, ChatConversation } from '@/store/useChatStore';
import { useAuthStore } from '@/store/auth.store';
import { ChatProfilePanel } from './ChatProfilePanel';

interface ChatWindowProps {
  conversation: ChatConversation;
  onBack: () => void;
}

const avatarColors = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-pink-500', 'bg-indigo-500', 'bg-rose-500'
];

const getColor = (name: string) =>
  avatarColors[name.charCodeAt(0) % avatarColors.length];

const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

const formatTime = (dateStr: string) =>
  new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const formatDateLabel = (dateStr: string) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ conversation, onBack }) => {
  const { token, user } = useAuthStore();
  const {
    messages,
    fetchMessages,
    sendMessage,
    markRead,
    typingUsers,
    socket,
    startCall
  } = useChatStore();

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimeout = useRef<NodeJS.Timeout | null>(null);
  const convMessages = messages[conversation.id] || [];

  // Get conversation display info
  const isDm = !conversation.isGroup;
  const otherParticipant = isDm
    ? conversation.participants.find(p => p.userId !== user?.id)?.user
    : null;
  const displayName = isDm ? otherParticipant?.name || 'User' : conversation.name || 'Group';

  useEffect(() => {
    if (!token) return;
    fetchMessages(conversation.id, token);
    markRead(conversation.id, token);
  }, [conversation.id, token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [convMessages]);

  const handleSend = async () => {
    if (!input.trim() || !token) return;
    const content = input.trim();
    setInput('');
    await sendMessage(conversation.id, content, token);
    // Stop typing indicator
    socket?.emit('chat:stop-typing', { conversationId: conversation.id });
    setIsTyping(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);

    if (!isTyping && user) {
      setIsTyping(true);
      socket?.emit('chat:typing', { conversationId: conversation.id, userName: user.name });
    }

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      setIsTyping(false);
      socket?.emit('chat:stop-typing', { conversationId: conversation.id });
    }, 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCall = () => {
    if (!user) return;
    startCall(conversation.id, user.name, user.tenantId);
  };

  const typersInConv = typingUsers[conversation.id] || [];
  const otherTypers = typersInConv.filter(t => t.userId !== user?.id);

  // Group messages by date
  const groupedMessages: { dateLabel: string; messages: typeof convMessages }[] = [];
  convMessages.forEach(msg => {
    const label = formatDateLabel(msg.createdAt);
    const last = groupedMessages[groupedMessages.length - 1];
    if (last && last.dateLabel === label) {
      last.messages.push(msg);
    } else {
      groupedMessages.push({ dateLabel: label, messages: [msg] });
    }
  });

  return (
    <div className="flex flex-col h-full relative">
      {/* Profile Panel Overlay */}
      {showProfile && (
        <ChatProfilePanel
          conversation={conversation}
          currentUserId={user?.id || ''}
          onClose={() => setShowProfile(false)}
          onCall={() => { setShowProfile(false); handleCall(); }}
        />
      )}

      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-white shrink-0">
        <button
          onClick={onBack}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ArrowLeft size={15} />
        </button>

        {/* Clickable Avatar + Name → opens profile */}
        <button
          onClick={() => setShowProfile(true)}
          className="flex items-center gap-2.5 flex-1 min-w-0 text-left hover:opacity-80 transition-opacity"
        >
          {isDm ? (
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${getColor(displayName)}`}>
              {getInitials(displayName)}
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shrink-0">
              <Users size={14} className="text-white" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-gray-900 truncate">{displayName}</p>
            {conversation.isGroup && (
              <p className="text-[10px] text-gray-400 font-medium">
                {conversation.participants.length} members · tap to view
              </p>
            )}
            {isDm && (
              <p className="text-[10px] text-gray-400 font-medium">tap to view profile</p>
            )}
          </div>
        </button>

        {/* Info + Call Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setShowProfile(true)}
            title="View Profile"
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <Info size={14} />
          </button>
          <button
            onClick={handleCall}
            title="Start Video Call"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-600 transition-colors"
          >
            <Phone size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 bg-gray-50/50">
        {convMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold text-white mb-3 ${isDm ? getColor(displayName) : 'bg-gray-300'}`}>
              {isDm ? getInitials(displayName) : <Users size={18} className="text-gray-600" />}
            </div>
            <p className="text-sm font-semibold text-gray-700">Start a conversation</p>
            <p className="text-xs text-gray-400 mt-1">Say hi to {displayName}!</p>
          </div>
        )}

        {groupedMessages.map(group => (
          <div key={group.dateLabel}>
            {/* Date divider */}
            <div className="flex items-center gap-3 py-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{group.dateLabel}</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {group.messages.map((msg, idx) => {
              const isMine = msg.senderId === user?.id;
              const prevMsg = group.messages[idx - 1];
              const showAvatar = !isMine && (!prevMsg || prevMsg.senderId !== msg.senderId);
              const isConsecutive = prevMsg && prevMsg.senderId === msg.senderId;

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-0.5' : 'mt-3'}`}
                >
                  {!isMine && (
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold text-white shrink-0 ${showAvatar ? getColor(msg.sender.name) : 'invisible'}`}>
                      {getInitials(msg.sender.name)}
                    </div>
                  )}
                  <div className={`max-w-[75%] ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                    {showAvatar && !isMine && (
                      <span className="text-[10px] font-semibold text-gray-500 mb-1 ml-1">{msg.sender.name}</span>
                    )}
                    <div
                      className={`px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                        isMine
                          ? 'bg-gray-900 text-white rounded-br-md'
                          : 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-bl-md'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[9px] text-gray-400 mt-0.5 mx-1">{formatTime(msg.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        {/* Typing indicator */}
        {otherTypers.length > 0 && (
          <div className="flex items-end gap-2 mt-2">
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-500 shrink-0">
              {getInitials(otherTypers[0].userName)}
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-3 py-2.5 shadow-sm flex items-center gap-1">
              {[0, 1, 2].map(i => (
                <span
                  key={i}
                  className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-100 bg-white shrink-0">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${displayName}...`}
            className="flex-1 px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 placeholder:text-gray-400"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-9 h-9 flex items-center justify-center bg-gray-900 text-white rounded-xl hover:bg-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
