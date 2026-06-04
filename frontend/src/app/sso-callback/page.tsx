'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import api from '@/services/api';
import { Loader2, Shield, AlertCircle, ArrowLeft } from 'lucide-react';

function SSOCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError('No authentication token provided from the SSO launchpad.');
      return;
    }

    const verifyToken = async () => {
      try {
        console.log('[SSO] Initiating verification for token...');
        const response = await api.post('/auth/sso-callback', { token });
        const { user, token: localToken } = response.data;

        if (!user || !localToken) {
          throw new Error('Invalid authentication response from CentraCRM backend.');
        }

        console.log('[SSO] Verification successful. Initializing session for:', user.email);
        setAuth(user, localToken);
        
        // Soft delay for premium transitional UX
        setTimeout(() => {
          router.push('/');
        }, 1000);
      } catch (err: any) {
        console.error('[SSO Error]', err);
        setError(
          err.response?.data?.message || 
          'Single Sign-On handshake failed. Please ensure your account is provisioned.'
        );
      }
    };

    verifyToken();
  }, [token, setAuth, router]);

  if (error) {
    return (
      <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-[16px] border border-black/6 shadow-sm text-[#1A1A1A] relative overflow-hidden">
        <div className="relative z-10 text-center">
          <div className="w-12 h-12 rounded-[10px] bg-red-50 border border-red-100 flex items-center justify-center text-red-600 mx-auto mb-4">
            <AlertCircle size={22} />
          </div>
          <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight mb-2">
            Verification Failed
          </h1>
          <p className="text-[#666] text-sm mb-6 leading-relaxed">
            {error}
          </p>
          <button
            onClick={() => router.push('/auth/login')}
            className="w-full bg-[#1A1A1A] hover:bg-[#333] text-white py-3 rounded-[8px] font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <ArrowLeft size={16} />
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-[16px] border border-black/6 shadow-sm text-[#1A1A1A] relative overflow-hidden">
      <div className="relative z-10 text-center py-4">
        <div className="relative w-16 h-16 mx-auto mb-6 flex items-center justify-center">
          {/* Pulsing glow background */}
          <div className="absolute inset-0 rounded-full bg-black/5 animate-ping"></div>
          <div className="w-12 h-12 rounded-[10px] bg-[#1A1A1A] flex items-center justify-center text-white shadow-sm relative z-10">
            <Shield size={22} className="text-white" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight mb-2">
          Verifying SSO Credentials
        </h1>
        <p className="text-[#888] text-[13px] font-semibold mb-6 flex items-center justify-center gap-2 animate-pulse">
          <Loader2 className="animate-spin text-[#1A1A1A]" size={14} />
          Connecting with Single Source of Truth...
        </p>
        <div className="w-full bg-[#F5F1EB] h-1.5 rounded-full overflow-hidden relative">
          <div className="absolute left-0 top-0 h-full bg-[#1A1A1A] rounded-full w-2/3 animate-[pulse_1.5s_infinite]"></div>
        </div>
      </div>
    </div>
  );
}

export default function SSOCallbackPage() {
  return (
    <div className="min-h-screen bg-[#F5F1EB] flex items-center justify-center p-4 font-sans">
      <Suspense fallback={
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-[16px] border border-black/6 shadow-sm text-[#1A1A1A] text-center">
          <Loader2 className="animate-spin mx-auto mb-4 text-[#1A1A1A]" size={28} />
          <p className="text-[#888] text-[13px] font-semibold">Initializing Callback...</p>
        </div>
      }>
        <SSOCallbackContent />
      </Suspense>
    </div>
  );
}
