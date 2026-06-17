'use client';

import React, { useState, useEffect } from 'react';
import { X, Users, MessageSquarePlus, Search, Check } from 'lucide-react';
import { useChatStore, ChatUser } from '@/store/useChatStore';
import { useAuthStore } from '@/store/auth.store';

interface NewChatModalProps {
  onClose: () => void;
}

export const NewChatModal: React.FC<NewChatModalProps> = ({ onClose }) => {
  const { tenantUsers, fetchTenantUsers, openDm, createGroup, fetchConversations } = useChatStore();
  const { token } = useAuthStore();
  const [mode, setMode] = useState<'dm' | 'group'>('dm');
  const [search, setSearch] = useState('');
  const [groupName, setGroupName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (token) fetchTenantUsers(token);
  }, [token]);

  const filtered = tenantUsers.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (id: string) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  };

  const handleStart = async () => {
    if (!token) return;
    if (mode === 'dm') {
      if (selected.length !== 1) return;
      await openDm(selected[0], token);
      await fetchConversations(token);
    } else {
      if (!groupName.trim() || selected.length < 1) return;
      await createGroup(groupName.trim(), selected, token);
      await fetchConversations(token);
    }
    onClose();
  };

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const avatarColors = [
    'bg-violet-500', 'bg-blue-500', 'bg-emerald-500',
    'bg-amber-500', 'bg-pink-500', 'bg-indigo-500'
  ];
  const getColor = (name: string) =>
    avatarColors[name.charCodeAt(0) % avatarColors.length];

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">New Conversation</h2>
            <p className="text-xs text-gray-500 mt-0.5">Start a chat with your teammates</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="px-6 pt-4 pb-2">
          <div className="flex bg-gray-100 rounded-xl p-1">
            {(['dm', 'group'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setSelected([]); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-bold rounded-lg transition-all ${mode === m ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {m === 'dm' ? <MessageSquarePlus size={12} /> : <Users size={12} />}
                {m === 'dm' ? 'Direct Message' : 'Group Chat'}
              </button>
            ))}
          </div>
        </div>

        {/* Group Name */}
        {mode === 'group' && (
          <div className="px-6 pt-2">
            <input
              type="text"
              placeholder="Group name..."
              value={groupName}
              onChange={e => setGroupName(e.target.value)}
              className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
            />
          </div>
        )}

        {/* Search */}
        <div className="px-6 pt-3">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search teammates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900/10 bg-gray-50"
            />
          </div>
        </div>

        {/* User List */}
        <div className="px-6 py-3 max-h-64 overflow-y-auto space-y-1">
          {filtered.length === 0 && (
            <p className="text-center text-xs text-gray-400 py-6">No teammates found</p>
          )}
          {filtered.map(user => {
            const isSelected = selected.includes(user.id);
            return (
              <button
                key={user.id}
                onClick={() => mode === 'dm' ? setSelected([user.id]) : toggleSelect(user.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${isSelected ? 'bg-gray-900 text-white' : 'hover:bg-gray-50 text-gray-700'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${isSelected ? 'bg-white/20' : getColor(user.name)}`}>
                  {getInitials(user.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                  <p className={`text-xs truncate ${isSelected ? 'text-white/60' : 'text-gray-400'}`}>{user.email}</p>
                </div>
                {isSelected && <Check size={14} className="text-white shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <span className="text-xs text-gray-400">
            {selected.length > 0 ? `${selected.length} selected` : 'Select a person'}
          </span>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-xs font-bold text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-all">
              Cancel
            </button>
            <button
              onClick={handleStart}
              disabled={mode === 'dm' ? selected.length !== 1 : (selected.length < 1 || !groupName.trim())}
              className="px-5 py-2 text-xs font-bold bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {mode === 'dm' ? 'Start Chat' : 'Create Group'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
