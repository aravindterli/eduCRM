'use client';

import React from 'react';
import { X, Mail, Users, Phone, Video, Crown } from 'lucide-react';
import { ChatConversation, ChatParticipant } from '@/store/useChatStore';

const avatarColors = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-pink-500', 'bg-indigo-500', 'bg-rose-500',
  'bg-teal-500', 'bg-orange-500', 'bg-cyan-500',
];

const getColor = (name: string) =>
  avatarColors[name.charCodeAt(0) % avatarColors.length];

const getInitials = (name: string) =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

interface ChatProfilePanelProps {
  conversation: ChatConversation;
  currentUserId: string;
  onClose: () => void;
  onCall: () => void;
}

export const ChatProfilePanel: React.FC<ChatProfilePanelProps> = ({
  conversation,
  currentUserId,
  onClose,
  onCall,
}) => {
  const isDm = !conversation.isGroup;
  const otherParticipant = isDm
    ? conversation.participants.find(p => p.userId !== currentUserId)
    : null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="absolute inset-0 z-10 bg-black/20 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Panel — slides in from the right inside the chat panel */}
      <div className="absolute inset-0 z-20 flex flex-col bg-white animate-in slide-in-from-right duration-200">

        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
            {isDm ? 'Profile' : 'Group Info'}
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-400 transition-colors"
          >
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* ── DM Profile ── */}
          {isDm && otherParticipant && (
            <div className="flex flex-col items-center pt-8 pb-6 px-6">
              {/* Large Avatar */}
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-lg mb-4 ${getColor(otherParticipant.user.name)}`}
              >
                {getInitials(otherParticipant.user.name)}
              </div>

              {/* Name */}
              <h2 className="text-lg font-bold text-gray-900 text-center">
                {otherParticipant.user.name}
              </h2>

              {/* Email */}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Mail size={11} className="text-gray-400" />
                <p className="text-xs text-gray-400">{otherParticipant.user.email}</p>
              </div>

              {/* Online Badge */}
              <div className="flex items-center gap-1.5 mt-3 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide">Teammate</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mt-6 w-full">
                <button
                  onClick={onCall}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-gray-50 hover:bg-emerald-50 border border-gray-100 hover:border-emerald-200 rounded-xl transition-all group"
                >
                  <Video size={16} className="text-gray-500 group-hover:text-emerald-600 transition-colors" />
                  <span className="text-[10px] font-bold text-gray-500 group-hover:text-emerald-600 transition-colors">Video Call</span>
                </button>
                <a
                  href={`mailto:${otherParticipant.user.email}`}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 rounded-xl transition-all group"
                >
                  <Mail size={16} className="text-gray-500 group-hover:text-blue-600 transition-colors" />
                  <span className="text-[10px] font-bold text-gray-500 group-hover:text-blue-600 transition-colors">Email</span>
                </a>
              </div>

              {/* Info Card */}
              <div className="mt-5 w-full bg-gray-50 rounded-2xl p-4 space-y-3">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Contact Info</p>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white border border-gray-100 flex items-center justify-center shrink-0">
                    <Mail size={12} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-medium">Email</p>
                    <p className="text-xs font-semibold text-gray-700">{otherParticipant.user.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-lg bg-white border border-gray-100 flex items-center justify-center shrink-0">
                    <Users size={12} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400 font-medium">Department</p>
                    <p className="text-xs font-semibold text-gray-700">Same Tenant</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Group Info ── */}
          {!isDm && (
            <div className="flex flex-col items-center pt-8 px-6 pb-6">
              {/* Group Avatar */}
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center shadow-lg mb-4">
                <Users size={32} className="text-white" />
              </div>

              {/* Group Name */}
              <h2 className="text-lg font-bold text-gray-900 text-center">
                {conversation.name || 'Group Chat'}
              </h2>

              {/* Member count badge */}
              <div className="flex items-center gap-1.5 mt-2 bg-gray-100 rounded-full px-3 py-1">
                <Users size={11} className="text-gray-500" />
                <span className="text-[11px] font-bold text-gray-600">
                  {conversation.participants.length} members
                </span>
              </div>

              {/* Call Button */}
              <button
                onClick={onCall}
                className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 bg-gray-900 hover:bg-gray-700 text-white text-xs font-bold rounded-xl transition-all"
              >
                <Video size={14} />
                Start Group Call
              </button>

              {/* Divider */}
              <div className="w-full mt-6 mb-3 flex items-center gap-2">
                <div className="flex-1 h-px bg-gray-100" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Members</span>
                <div className="flex-1 h-px bg-gray-100" />
              </div>

              {/* Member List */}
              <div className="w-full space-y-1">
                {conversation.participants.map((participant, index) => {
                  const isMe = participant.userId === currentUserId;
                  const isFirst = index === 0; // treat first as creator
                  return (
                    <div
                      key={participant.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors"
                    >
                      {/* Member Avatar */}
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${getColor(participant.user.name)}`}
                      >
                        {getInitials(participant.user.name)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-semibold text-gray-800 truncate">
                            {participant.user.name}
                          </p>
                          {isMe && (
                            <span className="text-[9px] font-bold text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                              You
                            </span>
                          )}
                          {isFirst && !isMe && (
                            <Crown size={10} className="text-amber-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 truncate">
                          {participant.user.email}
                        </p>
                      </div>

                      {/* Stacked avatar indicator */}
                      <div className={`w-2 h-2 rounded-full shrink-0 ${getColor(participant.user.name)} opacity-60`} />
                    </div>
                  );
                })}
              </div>

              {/* Joined date */}
              <p className="text-[10px] text-gray-400 mt-4 text-center">
                Group created{' '}
                {new Date(conversation.createdAt).toLocaleDateString(undefined, {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
