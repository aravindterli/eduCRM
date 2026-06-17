'use client';

import React, { useEffect, useRef } from 'react';
import { PhoneOff } from 'lucide-react';
import { useChatStore } from '@/store/useChatStore';

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

const JITSI_DOMAIN = process.env.NEXT_PUBLIC_JITSI_DOMAIN || 'meet.jit.si';

export const JitsiModal: React.FC = () => {
  const { activeCall, endCall } = useChatStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<any>(null);

  useEffect(() => {
    if (!activeCall) return;

    const loadJitsi = () => {
      if (!containerRef.current) return;

      apiRef.current = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
        roomName: activeCall.roomName,
        parentNode: containerRef.current,
        width: '100%',
        height: '100%',
        userInfo: {
          displayName: activeCall.displayName,
        },
        configOverwrite: {
          startWithAudioMuted: false,
          startWithVideoMuted: false,
          disableDeepLinking: true,
          prejoinPageEnabled: false,
          prejoinConfig: { enabled: false },
          requireDisplayName: false,
          enableWelcomePage: false,
          p2p: { enabled: true },
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          MOBILE_APP_PROMO: false,
          HIDE_INVITE_MORE_HEADER: true,
          TOOLBAR_BUTTONS: [
            'microphone', 'camera', 'desktop',
            'fullscreen', 'hangup', 'chat',
            'tileview', 'raisehand', 'videoquality',
          ],
        },
      });

      apiRef.current.addEventListener('videoConferenceLeft', () => endCall());
      apiRef.current.addEventListener('readyToClose', () => endCall());

      apiRef.current.addEventListener('videoConferenceJoined', () => {
        apiRef.current?.executeCommand('displayName', activeCall.displayName);
      });
    };

    if (window.JitsiMeetExternalAPI) {
      loadJitsi();
    } else {
      const script = document.createElement('script');
      script.src = `https://${JITSI_DOMAIN}/external_api.js`;
      script.async = true;
      script.onload = loadJitsi;
      document.head.appendChild(script);
    }

    return () => {
      if (apiRef.current) {
        try { apiRef.current.dispose(); } catch (_) {}
        apiRef.current = null;
      }
    };
  }, [activeCall]);

  if (!activeCall) return null;

  return (
    <div className="fixed inset-0 z-[200] flex flex-col bg-gray-950 animate-in fade-in duration-200">
      {/* Header */}
      <div className="h-14 bg-gray-900 border-b border-white/10 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white font-semibold text-sm tracking-tight">Team Call</span>
          <span className="text-gray-500 text-xs font-mono">{activeCall.roomName}</span>
        </div>
        <button
          onClick={endCall}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all"
        >
          <PhoneOff size={14} />
          End Call
        </button>
      </div>

      {/* Jitsi Frame Container */}
      <div ref={containerRef} className="flex-1 w-full" />
    </div>
  );
};
