'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Video, AlertTriangle } from 'lucide-react';

export default function WebinarJoinPage() {
  const { id } = useParams();
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const recordAttendanceAndRedirect = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'}/webinars/attend/${id}`, {
          method: 'POST',
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.meetingUrl) {
            window.location.replace(data.meetingUrl);
          } else {
            setError('The session has not started yet or the link is invalid.');
          }
        } else {
          const errData = await response.json().catch(() => ({}));
          setError(errData.message || 'Invalid join credentials. Please verify your registration link.');
        }
      } catch (err) {
        console.error('Redirection error', err);
        setError('Network error. Please try joining again.');
      }
    };

    if (id) {
      recordAttendanceAndRedirect();
    }
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-black/10 p-10 rounded-[24px] shadow-sm text-center animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-[20px] bg-amber-50 border border-amber-100 text-amber-600 flex items-center justify-center mx-auto mb-6">
            <AlertTriangle size={30} />
          </div>
          <h1 className="text-xl font-black mb-3 tracking-tight">Redirection Error</h1>
          <p className="text-slate-500 text-xs font-semibold leading-relaxed mb-6">
            {error}
          </p>
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-[#1A1A1A] hover:bg-black text-white font-bold py-3.5 rounded-[12px] text-xs uppercase tracking-wider transition-all"
          >
            Go to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A1A1A] flex flex-col items-center justify-center p-6 font-sans select-none">
      <div className="text-center space-y-6">
        <div className="relative w-20 h-20 mx-auto">
          {/* Pulsing visual outer ring */}
          <div className="absolute inset-0 rounded-[24px] bg-[#EADEC9]/20 border border-[#D5C29D]/30 animate-ping opacity-75" />
          
          {/* Main icon block */}
          <div className="relative w-20 h-20 rounded-[24px] bg-white border border-black/10 flex items-center justify-center text-[#1A1A1A] shadow-sm">
            <Video size={32} className="animate-pulse" />
          </div>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-lg font-black tracking-tight uppercase">Entering Live Room</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
            <Loader2 className="animate-spin text-slate-400" size={14} />
            Connecting secure session...
          </p>
        </div>
      </div>
    </div>
  );
}
