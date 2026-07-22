'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Mail, Phone, MessageSquare, Globe, Facebook, Instagram, Linkedin,
  ArrowLeft, ArrowRight, Send, Target, TrendingUp, BarChart2, Megaphone
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';

export default function ChooseCampaignTypePage() {
  const router = useRouter();

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <button
          onClick={() => router.push('/marketing')}
          className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] mb-8 transition-colors group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Campaigns
        </button>

        <div className="text-center mb-12">
          <h1 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">Create a New Campaign</h1>
          <p className="text-sm text-[#888] mt-2 max-w-md mx-auto">
            Choose the type of campaign you want to launch. Each flow is tailored to its purpose.
          </p>
        </div>

        {/* Campaign Type Cards — 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {/* Card 1: Direct Marketing */}
          <div
            onClick={() => router.push('/marketing/campaigns/new/direct')}
            className="group relative bg-white border border-black/8 hover:border-indigo-500 rounded-[24px] p-8 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-300 opacity-60" />

            <div>
              <div className="w-14 h-14 rounded-[16px] bg-indigo-50 flex items-center justify-center text-indigo-600 mb-6 group-hover:scale-105 transition-transform">
                <Send size={24} />
              </div>

              <h2 className="text-xl font-bold text-[#1A1A1A] mb-3">Direct Marketing</h2>
              <p className="text-[13px] leading-relaxed text-[#666] mb-6">
                Send personalized messages directly to individual leads in your CRM. Nurture them through targeted lists.
              </p>

              <div className="space-y-3.5 mb-8">
                <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Available Channels</p>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shrink-0"><Mail size={11} /></span>
                    Email Campaigns
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 shrink-0"><Phone size={11} /></span>
                    SMS Push Notifications
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0"><MessageSquare size={11} /></span>
                    WhatsApp Broadcasting
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-black/5 flex items-center justify-between text-indigo-600">
              <span className="text-[13px] font-bold">Start Direct Campaign</span>
              <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center group-hover:translate-x-1.5 transition-transform duration-300">
                <ArrowRight size={14} />
              </div>
            </div>
          </div>

          {/* Card 2: Social Media Post */}
          <div
            onClick={() => router.push('/marketing/campaigns/new/social')}
            className="group relative bg-white border border-black/8 hover:border-pink-500 rounded-[24px] p-8 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-300 opacity-60" />

            <div>
              <div className="w-14 h-14 rounded-[16px] bg-pink-50 flex items-center justify-center text-pink-600 mb-6 group-hover:scale-105 transition-transform">
                <Globe size={24} />
              </div>

              <h2 className="text-xl font-bold text-[#1A1A1A] mb-3">Social Media Post</h2>
              <p className="text-[13px] leading-relaxed text-[#666] mb-6">
                Publish organic posts and announcements directly to your brand channels to drive inbound traffic and engagement.
              </p>

              <div className="space-y-3.5 mb-8">
                <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Supported Platforms</p>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] shrink-0"><Facebook size={11} /></span>
                    Facebook Pages
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#E1306C]/10 flex items-center justify-center text-[#E1306C] shrink-0"><Instagram size={11} /></span>
                    Instagram Business
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#0A66C2]/10 flex items-center justify-center text-[#0A66C2] shrink-0"><Linkedin size={11} /></span>
                    LinkedIn Corporate Pages
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-black/5 flex items-center justify-between text-pink-600">
              <span className="text-[13px] font-bold">Start Social Post</span>
              <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center group-hover:translate-x-1.5 transition-transform duration-300">
                <ArrowRight size={14} />
              </div>
            </div>
          </div>

          {/* Card 3: Paid Ads Campaign — NEW */}
          <div
            onClick={() => router.push('/marketing/campaigns/new/ads')}
            className="group relative bg-white border border-black/8 hover:border-violet-500 rounded-[24px] p-8 cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Badge */}
            <div className="absolute top-4 right-4 bg-violet-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wide">New</div>
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-50 rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-300 opacity-60" />

            <div>
              <div className="w-14 h-14 rounded-[16px] bg-violet-50 flex items-center justify-center text-violet-600 mb-6 group-hover:scale-105 transition-transform">
                <Megaphone size={24} />
              </div>

              <h2 className="text-xl font-bold text-[#1A1A1A] mb-3">Paid Ads Campaign</h2>
              <p className="text-[13px] leading-relaxed text-[#666] mb-6">
                Launch and manage real paid advertising campaigns on Meta, Google, and LinkedIn. Full budget, targeting, and creative control.
              </p>

              <div className="space-y-3.5 mb-8">
                <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider">Ad Platforms</p>
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#1877F2]/10 flex items-center justify-center text-[#1877F2] shrink-0"><Facebook size={11} /></span>
                    Meta Ads (FB + Instagram)
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#EA4335]/10 flex items-center justify-center text-[#EA4335] shrink-0"><BarChart2 size={11} /></span>
                    Google Ads
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#444]">
                    <span className="w-6 h-6 rounded-full bg-[#0A66C2]/10 flex items-center justify-center text-[#0A66C2] shrink-0"><Linkedin size={11} /></span>
                    LinkedIn Ads
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-black/5 flex items-center justify-between text-violet-600">
              <span className="text-[13px] font-bold">Launch Ads Campaign</span>
              <div className="w-8 h-8 rounded-full bg-violet-50 flex items-center justify-center group-hover:translate-x-1.5 transition-transform duration-300">
                <ArrowRight size={14} />
              </div>
            </div>
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
