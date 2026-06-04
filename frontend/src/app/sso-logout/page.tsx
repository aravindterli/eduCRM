'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Shield, LogOut } from 'lucide-react';

/**
 * SSO Logout Landing Page
 *
 * The SSO Dashboard redirects here (as a front-channel logout signal) after
 * a user logs out of the dashboard.  This page:
 *  1. Clears the Zustand auth store (wipes user + token from memory)
 *  2. Removes the persisted token from localStorage
 *  3. Redirects to the login page
 *
 * Back-channel logout (server-side token revocation) is handled separately
 * via the LOGOUT_USER webhook received by the CentraCRM backend.
 */
export default function SSOLogoutPage() {
  const { logout } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // Clear CentraCRM local session immediately
    logout();
    localStorage.removeItem('centracrm_token');
    sessionStorage.clear();

    // Small delay so the user sees the logout screen rather than a flash
    const timer = setTimeout(() => {
      router.replace('/auth/login');
    }, 2000);

    return () => clearTimeout(timer);
  }, [logout, router]);

  return (
    <div className="min-h-screen bg-[#F5F1EB] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white p-10 rounded-2xl border border-black/6 shadow-sm text-center">
        <div className="w-14 h-14 rounded-xl bg-[#1A1A1A] flex items-center justify-center text-white mx-auto mb-5 shadow">
          <LogOut size={24} />
        </div>
        <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight mb-2">
          Signed Out Successfully
        </h1>
        <p className="text-[#888] text-sm leading-relaxed mb-6">
          Your SSO session has been terminated. All active sessions across
          the platform have been closed securely.
        </p>
        <div className="flex items-center justify-center gap-2 text-[#888] text-xs font-semibold">
          <Shield size={12} className="text-[#1A1A1A]" />
          Redirecting to login…
        </div>
        <div className="mt-4 w-full bg-[#F5F1EB] h-1 rounded-full overflow-hidden">
          <div className="h-full bg-[#1A1A1A] rounded-full animate-[grow_2s_ease-in-out_forwards]" />
        </div>
      </div>

      <style jsx>{`
        @keyframes grow {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
}
