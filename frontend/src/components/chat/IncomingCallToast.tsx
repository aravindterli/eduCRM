'use client';

import React from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { useChatStore } from '@/store/useChatStore';
import { useAuthStore } from '@/store/auth.store';

export const IncomingCallToast: React.FC = () => {
  const { incomingCall, acceptCall, dismissCall } = useChatStore();
  const { user } = useAuthStore();

  if (!incomingCall) return null;

  const handleAccept = () => {
    if (!user) return;
    acceptCall(incomingCall, user.name);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[190] animate-in slide-in-from-bottom-4 duration-300">
      <div className="bg-gray-900 text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-4 min-w-[320px]">
        {/* Pulsing icon */}
        <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
          <Video size={18} className="text-green-400 animate-pulse" />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Incoming Call</p>
          <p className="text-sm font-bold text-white truncate">{incomingCall.callerName}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={dismissCall}
            className="w-9 h-9 flex items-center justify-center bg-red-600 hover:bg-red-500 text-white rounded-full transition-all"
            title="Decline"
          >
            <PhoneOff size={14} />
          </button>
          <button
            onClick={handleAccept}
            className="w-9 h-9 flex items-center justify-center bg-green-500 hover:bg-green-400 text-white rounded-full transition-all"
            title="Accept"
          >
            <Phone size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
