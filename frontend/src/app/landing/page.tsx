'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

/* ─────────────────────────────────────────────────────────────
   ICON COMPONENTS  (SVG — no emoji, no encoding issues)
───────────────────────────────────────────────────────────── */

const IconTarget = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="6" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="2" strokeWidth="1.8" />
  </svg>
);
const IconClipboard = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
);
const IconChart = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);
const IconZap = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);
const IconBot = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <rect x="3" y="11" width="18" height="10" rx="2" strokeWidth="1.8" />
    <path strokeLinecap="round" strokeWidth="1.8" d="M12 11V7m-4 4V9m8 2V9" />
    <circle cx="8.5" cy="15" r="1" fill="currentColor" />
    <circle cx="15.5" cy="15" r="1" fill="currentColor" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 19h6M8 7a4 4 0 018 0" />
  </svg>
);
const IconRocket = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);
const IconGrad = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l9-5-9-5-9 5 9 5z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
  </svg>
);
const IconBuilding = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);
const IconHeartPulse = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h2l1.5-3 2 6 1.5-3H18" />
  </svg>
);
const IconBriefcase = () => (
  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);
const IconArrowRight = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
  </svg>
);
const IconCheck = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);
const IconChevronRight = () => (
  <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
  </svg>
);
const IconChevronDown = ({ rotate }: { rotate?: boolean }) => (
  <svg
    className={`w-4 h-4 transition-transform duration-300 ${rotate ? 'rotate-180' : ''}`}
    fill="none" stroke="currentColor" viewBox="0 0 24 24"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

/* ─────────────────────────────────────────────────────────────
   DATA
───────────────────────────────────────────────────────────── */

const NAV_SECTIONS = [
  { id: 'hero', label: 'Home' },
  { id: 'sectors', label: 'Sectors' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'cta', label: 'Get Started' },
];

const SECTORS = [
  {
    key: 'EDUCATION',
    label: 'Education',
    tagline: 'For Consultancies & EdTech',
    description: 'Manage student leads, university applications, visa tracking, counselling sessions and fee collections — all in one pipeline.',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    accentBorder: 'border-blue-100',
    avatarBg: 'bg-blue-600',
    tags: ['Student Leads', 'Applications', 'Visa Tracking', 'Counselling', 'Fee Collection'],
    stat: '500+ consultancies',
    Icon: IconGrad,
  },
  {
    key: 'REAL_ESTATE',
    label: 'Real Estate',
    tagline: 'For Agencies & Developers',
    description: 'Track property prospects, manage site visits, log bookings, handle installment payments and close deals faster.',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-100',
    avatarBg: 'bg-emerald-600',
    tags: ['Property Prospects', 'Site Visits', 'Bookings', 'Installments', 'Agent Reports'],
    stat: '200+ agencies',
    Icon: IconBuilding,
  },
  {
    key: 'HEALTHCARE',
    label: 'Healthcare',
    tagline: 'For Clinics & Hospitals',
    description: 'Manage patient inquiries, schedule consultations, track cases, send appointment reminders and handle billing.',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    accentBorder: 'border-rose-100',
    avatarBg: 'bg-rose-600',
    tags: ['Patient Leads', 'Consultations', 'Case Tracking', 'Appointments', 'Billing'],
    stat: '150+ clinics',
    Icon: IconHeartPulse,
  },
  {
    key: 'GENERIC',
    label: 'Any Business',
    tagline: 'Universal CRM for Every Team',
    description: 'A fully flexible CRM that adapts to your workflow — custom stages, custom fields, custom terminology. Built for any sales team.',
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-600',
    accentBorder: 'border-purple-100',
    avatarBg: 'bg-purple-600',
    tags: ['Custom Pipeline', 'Custom Fields', 'Any Product', 'Any Service', 'Any Team'],
    stat: 'Fully customisable',
    Icon: IconBriefcase,
  },
];

const FEATURES = [
  {
    tab: 'Pipeline',
    Icon: IconTarget,
    headline: 'Capture Every Lead, Close Every Deal',
    description:
      'Whether they are students, property buyers, patients or clients — track every contact from first touch to conversion. AI-powered scoring, auto-assignment and follow-ups built in.',
    bullets: [
      'Smart lead scoring with AI signals',
      'Auto-assign by agent capacity',
      'WhatsApp & Email follow-up sequences',
      'Real-time Kanban pipeline board',
    ],
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    accentBorder: 'border-blue-100',
    accentDot: 'bg-blue-600',
    sectionBg: 'bg-blue-50/40',
  },
  {
    tab: 'Workflows',
    Icon: IconClipboard,
    headline: 'Automate Your Entire Process',
    description:
      'From document checklists to booking confirmations to consultation records — Centra CRM adapts its workflow to your sector with smart templates, reminders and status tracking.',
    bullets: [
      'Sector-adapted workflow templates',
      'Document & checklist management',
      'Appointment & deadline reminders',
      'Multi-stage status automation',
    ],
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-100',
    accentDot: 'bg-emerald-600',
    sectionBg: 'bg-emerald-50/40',
  },
  {
    tab: 'Analytics',
    Icon: IconChart,
    headline: 'Data-Driven Decisions, Every Day',
    description:
      'Beautiful dashboards showing revenue trends, team performance, conversion funnels and forecasts — updated in real-time, tailored to your sector terminology.',
    bullets: [
      'Revenue & payment tracking',
      'Agent & team leaderboards',
      'Funnel conversion analytics',
      'Custom report builder',
    ],
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-600',
    accentBorder: 'border-purple-100',
    accentDot: 'bg-purple-600',
    sectionBg: 'bg-purple-50/40',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Capture Every Lead',
    description: 'Bring in contacts from WhatsApp, your website, social media or CSV. Centra CRM auto-enriches each record and routes it to the right agent instantly.',
    Icon: IconZap,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    accentBorder: 'border-blue-100',
  },
  {
    number: '02',
    title: 'Nurture & Engage',
    description: 'AI drafts personalised follow-ups. Your team gets smart task queues. Automated reminders keep every deal warm — across every sector.',
    Icon: IconBot,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    accentBorder: 'border-indigo-100',
  },
  {
    number: '03',
    title: 'Convert & Scale',
    description: 'Close deals, collect payments, manage documents — then watch your revenue dashboards climb month on month across all verticals.',
    Icon: IconRocket,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-100',
  },
];

const TESTIMONIALS = [
  {
    name: 'Riya Sharma',
    role: 'Director, Apex Education Consultants',
    sector: 'Education',
    avatar: 'RS',
    text: 'Centra CRM transformed how we manage 2,000+ student leads a month. Our conversion rate jumped 40% in the first quarter. The AI follow-ups alone saved us 3 hours a day.',
    stars: 5,
    highlight: '40% conversion boost',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    accentBorder: 'border-blue-100',
    avatarBg: 'bg-blue-600',
  },
  {
    name: 'Vikram Sood',
    role: 'Sales Head, Skyline Realty',
    sector: 'Real Estate',
    avatar: 'VS',
    text: 'We closed 3x more property bookings after switching to Centra CRM. The site visit tracker and installment reminders are game-changers for our agents on the ground.',
    stars: 5,
    highlight: '3x more bookings',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    accentBorder: 'border-emerald-100',
    avatarBg: 'bg-emerald-600',
  },
  {
    name: 'Dr. Priya Nair',
    role: 'Operations Director, MediCare Clinics',
    sector: 'Healthcare',
    avatar: 'PN',
    text: 'Patient follow-up used to fall through the cracks. Centra CRM automated our consultation reminders and billing — our no-show rate dropped 60% in two months.',
    stars: 5,
    highlight: '60% fewer no-shows',
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    accentBorder: 'border-rose-100',
    avatarBg: 'bg-rose-600',
  },
];

const CONNECTORS = [
  {
    name: 'WhatsApp',
    color: 'hover:border-[#25D366]/30 hover:bg-[#25D366]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <path fill="#25D366" d="M12.012 2c-5.506 0-9.97 4.46-9.97 9.969 0 1.761.458 3.479 1.332 5.006L2 22l5.187-1.36a9.923 9.923 0 0 0 4.821 1.246h.004c5.506 0 9.97-4.462 9.97-9.97C21.982 6.46 17.519 2 12.012 2zm0 18.286c-1.493 0-2.957-.401-4.24-1.159l-.304-.18-3.153.826.84-3.074-.197-.314a8.232 8.232 0 0 1-1.262-4.417c0-4.541 3.702-8.241 8.258-8.241 2.206 0 4.28.86 5.839 2.42a8.177 8.177 0 0 1 2.413 5.826c-.002 4.542-3.703 8.243-8.254 8.243z" />
      </svg>
    )
  },
  {
    name: 'Twilio',
    color: 'hover:border-[#F22F46]/30 hover:bg-[#F22F46]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#F22F46">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-4 12c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm4 0c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm0-4c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm4 4c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" />
      </svg>
    )
  },
  {
    name: 'Razorpay',
    color: 'hover:border-[#0F75EC]/30 hover:bg-[#0F75EC]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <path d="M2 14.5l10-12.5 8 7-9 13.5z" fill="#0F75EC" />
        <path d="M12 2L2 14.5h9L12 2z" fill="#00D2FF" />
      </svg>
    )
  },
  {
    name: 'Stripe',
    color: 'hover:border-[#635BFF]/30 hover:bg-[#635BFF]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#635BFF">
        <path d="M20 10.1c0-4.1-2.1-5.9-5.7-5.9-3.9 0-6.1 2.3-6.1 5.9 0 3.7 2.8 4.7 5.8 5.4 2.1.5 2.8.9 2.8 1.8 0 .8-.8 1.2-2 1.2-1.6 0-3-.5-4.1-1.2V21c1.3.6 2.9.9 4.3.9 4.1 0 6-2 6-5.8 0-4.1-3-5-6-5.7-2.1-.5-2.6-.9-2.6-1.7 0-.7.7-1.1 1.8-1.1 1.4 0 2.6.4 3.4.9V10.1z" />
      </svg>
    )
  },
  {
    name: 'Google Ads',
    color: 'hover:border-[#4285F4]/30 hover:bg-[#4285F4]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <path d="M17.5 12.2l-6.4-11C10.7.5 9.8 0 8.9 0c-.9 0-1.8.5-2.2 1.2l-6.4 11c-.5.8-.5 1.8 0 2.6l6.4 11c.4.7 1.3 1.2 2.2 1.2.9 0 1.8-.5 2.2-1.2l6.4-11c.5-.8.5-1.8 0-2.6z" fill="#FBBC05" />
        <path d="M23.7 12.2l-6.4-11c-.4-.7-1.3-1.2-2.2-1.2-.9 0-1.8.5-2.2 1.2l6.4 11c.5.8.5 1.8 0 2.6l-6.4 11c-.4.7-1.3 1.2-2.2 1.2-.9 0-1.8-.5 2.2-1.2l6.4-11c.5-.8.5-1.8 0-2.6z" fill="#4285F4" />
        <circle cx="8.9" cy="13" r="4.5" fill="#34A853" />
      </svg>
    )
  },
  {
    name: 'Meta Ads',
    color: 'hover:border-[#0064E0]/30 hover:bg-[#0064E0]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <path d="M16.92 5.09c-1.63 0-3.08.77-3.92 2A4.92 4.92 0 0 0 9.08 5.1c-2.76 0-5 2.24-5 5s2.24 5 5 5c1.63 0 3.08-.77 3.92-2a4.92 4.92 0 0 0 3.92 2c2.76 0 5-2.24 5-5s-2.24-5-5-5zm0 8a3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3 3 3 3 0 0 1-3 3zm-7.84 0a3 3 0 0 1-3-3 3 3 0 0 1 3-3 3 3 0 0 1 3 3 3 3 0 0 1-3 3z" fill="#0064E0" />
        <circle cx="16.92" cy="10.09" r="1.5" fill="#0064E0" />
      </svg>
    )
  },
  {
    name: 'Google Calendar',
    color: 'hover:border-[#1A73E8]/30 hover:bg-[#1A73E8]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" fill="#1A73E8" />
        <path d="M3 8h18v11c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V8z" fill="#FFF" />
        <path d="M7 11h3v2H7zm7 0h3v2h-3zm-7 4h3v2H7zm7 0h3v2h-3z" fill="#1A73E8" />
      </svg>
    )
  },
  {
    name: 'SMTP',
    color: 'hover:border-[#4B5563]/30 hover:bg-[#4B5563]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="3" width="20" height="7" rx="1.5" fill="#4B5563" />
        <rect x="2" y="11" width="20" height="7" rx="1.5" fill="#4B5563" />
        <circle cx="6" cy="6.5" r="1.2" fill="#10B981" />
        <circle cx="6" cy="14.5" r="1.2" fill="#10B981" />
        <path d="M12 6.5h6M12 14.5h6" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
        <path d="M2 19h20" stroke="#9CA3AF" strokeWidth="2" />
      </svg>
    )
  },
  {
    name: 'Jitsi Meet',
    color: 'hover:border-[#1D76BC]/30 hover:bg-[#1D76BC]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#1D76BC" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    )
  },
  {
    name: 'Facebook',
    color: 'hover:border-[#1877F2]/30 hover:bg-[#1877F2]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#1877F2">
        <circle cx="12" cy="12" r="12" />
        <path d="M14.5 12h-2.5v7h-3v-7h-2v-2.5h2v-2c0-2 1.2-3.2 3.1-3.2.9 0 1.7.1 1.9.1v2.2h-1.3c-1 0-1.2.5-1.2 1.2v1.7h2.5l-.5 2.5z" fill="#FFF" />
      </svg>
    )
  },
  {
    name: 'Instagram',
    color: 'hover:border-[#F71735]/30 hover:bg-[#F71735]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="url(#ig-grad)" />
        <rect x="5" y="5" width="14" height="14" rx="4" stroke="#FFF" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3" stroke="#FFF" strokeWidth="1.8" />
        <circle cx="16.5" cy="7.5" r="1" fill="#FFF" />
        <defs>
          <linearGradient id="ig-grad" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FED01E" />
            <stop offset="0.5" stopColor="#F71735" />
            <stop offset="1" stopColor="#C13584" />
          </linearGradient>
        </defs>
      </svg>
    )
  },
  {
    name: 'LinkedIn',
    color: 'hover:border-[#0A66C2]/30 hover:bg-[#0A66C2]/5',
    Icon: () => (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="#0A66C2">
        <rect width="24" height="24" rx="4" />
        <path d="M8.2 19V9.1H5V19h3.2zm-1.6-11.2c1 0 1.8-.8 1.8-1.8S7.6 4.2 6.6 4.2s-1.8.8-1.8 1.8.8 1.8 1.8 1.8zM19 19v-5.6c0-3-1.6-4.4-3.7-4.4-1.7 0-2.5 1-2.9 1.6V9.1H9.2V19h3.2v-5.2c0-.3 0-.5.1-.7.2-.5.7-1 1.4-1 1 0 1.3.7 1.3 1.8V19H19z" fill="#FFF" />
      </svg>
    )
  }
];

const TIERS = [
  {
    name: 'Basic',
    tagline: 'Perfect for solo consultants',
    price: '999',
    period: '/month',
    cardBorder: 'border-black/10',
    avatarBg: 'bg-[#1A1A1A]',
    btnClass: 'bg-[#1A1A1A] text-[#F5F1EB] hover:bg-[#2A2A2A]',
    featured: false,
    badge: null,
    features: ['3 Agent Seats', '500 Leads/month', '5 Programs', 'AI Follow-ups', 'Basic Analytics', 'WhatsApp + Email', 'Email Support'],
  },
  {
    name: 'Growth',
    tagline: 'For growing consultancies',
    price: '2,999',
    period: '/month',
    cardBorder: 'border-blue-200',
    avatarBg: 'bg-blue-600',
    btnClass: 'bg-blue-600 text-white hover:bg-blue-700',
    featured: true,
    badge: 'Most Popular',
    features: ['10 Agent Seats', '5,000 Leads/month', '25 Programs', 'AI Follow-ups', 'Advanced Analytics', 'WhatsApp + Email', 'API Access', 'Priority Support'],
  },
  {
    name: 'Enterprise',
    tagline: 'Built for large operations',
    price: '7,999',
    period: '/month',
    cardBorder: 'border-indigo-200',
    avatarBg: 'bg-indigo-600',
    btnClass: 'bg-indigo-600 text-white hover:bg-indigo-700',
    featured: false,
    badge: null,
    features: ['Unlimited Seats', 'Unlimited Leads', 'Unlimited Programs', 'AI Follow-ups', 'Full Analytics Suite', 'WhatsApp + Email', 'API Access', 'Custom Domain', 'Priority SLA', 'Dedicated CSM'],
  },
  {
    name: 'Custom',
    tagline: 'White-label your brand',
    price: null,
    period: '',
    cardBorder: 'border-amber-200',
    avatarBg: 'bg-amber-500',
    btnClass: 'bg-amber-500 text-white hover:bg-amber-600',
    featured: false,
    badge: 'White Label',
    features: ['Everything in Enterprise', 'Full White Label', 'Custom Integrations', 'On-premise Option', 'Custom Branding', 'Dedicated Team', 'SLA Guarantee', 'Contract Pricing'],
  },
];

const COMPARE_ROWS = [
  { feature: 'Agent / User Seats', basic: '3', growth: '10', enterprise: 'Unlimited', custom: 'Unlimited' },
  { feature: 'Leads per Month', basic: '500', growth: '5,000', enterprise: 'Unlimited', custom: 'Unlimited' },
  { feature: 'Programs / Courses', basic: '5', growth: '25', enterprise: 'Unlimited', custom: 'Unlimited' },
  { feature: 'AI Follow-up Sequences', basic: true, growth: true, enterprise: true, custom: true },
  { feature: 'WhatsApp & Email', basic: true, growth: true, enterprise: true, custom: true },
  { feature: 'Kanban Pipeline', basic: true, growth: true, enterprise: true, custom: true },
  { feature: 'Document Management', basic: true, growth: true, enterprise: true, custom: true },
  { feature: 'Analytics Dashboard', basic: 'Basic', growth: 'Advanced', enterprise: 'Full Suite', custom: 'Custom' },
  { feature: 'API Access', basic: false, growth: true, enterprise: true, custom: true },
  { feature: 'Custom Domain', basic: false, growth: false, enterprise: true, custom: true },
  { feature: 'White Label', basic: false, growth: false, enterprise: false, custom: true },
  { feature: 'Custom Integrations', basic: false, growth: false, enterprise: false, custom: true },
  { feature: 'Support', basic: 'Email', growth: 'Priority', enterprise: 'Dedicated CSM', custom: 'SLA Guaranteed' },
];

/* ─────────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────────── */

function CheckCell({ ok }: { ok: boolean | string }) {
  if (typeof ok === 'string') {
    return <span className="text-blue-600 text-sm font-semibold">{ok}</span>;
  }
  return ok ? (
    <svg className="w-5 h-5 text-emerald-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
    </svg>
  ) : (
    <svg className="w-4 h-4 text-slate-300 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: count }).map((_, i) => (
        <svg key={i} className="w-4 h-4 text-amber-400 fill-amber-400" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   TOP NAV
───────────────────────────────────────────────────────────── */

function TopNav({ activeSection }: { activeSection: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#F5F1EB]/95 backdrop-blur-md border-b border-black/8 shadow-sm' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* <div className="w-8 h-8 rounded-xl bg-[#1A1A1A] flex items-center justify-center text-[#F5F1EB] font-black text-sm shadow-sm">C</div> */}
          <span className="text-[#1A1A1A] font-black text-lg">Centra CRM</span>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-[#b39c0c] text-green text-xs font-bold tracking-wider">BETA</span>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_SECTIONS.slice(0, -1).map((s, i) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeSection === i ? 'text-[#1A1A1A] bg-black/8' : 'text-slate-500 hover:text-[#1A1A1A] hover:bg-black/5'}`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/auth/login" className="hidden sm:inline-flex text-slate-600 text-sm font-semibold hover:text-[#1A1A1A] transition-colors">
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1A1A1A] text-[#F5F1EB] text-sm font-bold shadow-sm hover:bg-[#2A2A2A] hover:scale-[1.02] transition-all"
          >
            Start Free <IconArrowRight />
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-black/10 text-[#1A1A1A] hover:bg-black/5"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#F5F1EB] border-t border-black/8 px-6 py-4 shadow-sm">
          {NAV_SECTIONS.map((s) => (
            <button key={s.id} onClick={() => scrollTo(s.id)} className="w-full text-left px-4 py-3 rounded-xl text-slate-600 font-semibold hover:text-[#1A1A1A] hover:bg-black/5 transition-colors">
              {s.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}

/* ─────────────────────────────────────────────────────────────
   DOT NAV
───────────────────────────────────────────────────────────── */

function DotNav({ active, onNavigate }: { active: number; onNavigate: (id: string) => void }) {
  return (
    <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-3 items-center">
      {NAV_SECTIONS.map((section, i) => (
        <button key={section.id} title={section.label} onClick={() => onNavigate(section.id)} className="group relative flex items-center justify-center">
          <span className={`block rounded-full transition-all duration-300 ${active === i ? 'w-3 h-3 bg-[#1A1A1A] shadow-md' : 'w-2 h-2 bg-black/20 group-hover:bg-black/40'}`} />
          <span className="absolute right-6 whitespace-nowrap text-xs font-semibold text-[#1A1A1A] bg-white px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-200 border border-black/10 shadow-sm">
            {section.label}
          </span>
        </button>
      ))}
    </nav>
  );
}

/* ─────────────────────────────────────────────────────────────
   HERO
───────────────────────────────────────────────────────────── */

function HeroSection() {
  return (
    <section id="hero" className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-[#F5F1EB]">
      <div className="absolute inset-0 pointer-events-none opacity-[0.35]" style={{ backgroundImage: 'radial-gradient(circle, #1A1A1A 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-blue-100/60 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-indigo-100/50 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-32 pb-24">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-black/10 bg-white text-[#1A1A1A] text-sm font-semibold mb-10 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
          Trusted by 850+ businesses across all industries
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div>
            <h1 className="text-5xl lg:text-7xl font-black leading-[1.05] tracking-tight text-[#1A1A1A] mb-6">
              The CRM that{' '}
              <span className="relative inline-block">
                <span className="relative z-10">works for every</span>
                <span className="absolute bottom-1 left-0 right-0 h-3 bg-blue-200 -z-0 rounded-sm" style={{ transform: 'skewX(-2deg)' }} />
              </span>{' '}
              industry
            </h1>

            <p className="text-xl text-slate-600 leading-relaxed mb-10 max-w-lg">
              Centra CRM is the AI-powered CRM that adapts to your sector. Education, Real Estate, Healthcare or any business — one powerful platform, built for your workflow.
            </p>

            {/* Sector pills */}
            {/* <div className="flex flex-wrap gap-2.5 mb-10">
              {[
                { label: 'Education', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
                { label: 'Real Estate', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
                { label: 'Healthcare', bg: 'bg-rose-50', text: 'text-rose-600', border: 'border-rose-100' },
                { label: 'Any Business', bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-100' },
              ].map((sector) => (
                <span key={sector.label} className={`px-4 py-2 rounded-xl border ${sector.border} ${sector.bg} ${sector.text} text-sm font-bold shadow-sm`}>
                  {sector.label}
                </span>
              ))}
            </div> */}

            <div className="flex flex-wrap gap-4 mb-14">
              <Link
                href="/auth/signup"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-[#1A1A1A] text-[#F5F1EB] font-bold text-lg shadow-md hover:bg-[#2A2A2A] hover:shadow-lg hover:scale-[1.02] transition-all duration-200"
              >
                Start Free Trial <IconArrowRight />
              </Link>
              {/* <button
                onClick={() => document.getElementById('sectors')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl border border-black/15 text-[#1A1A1A] font-semibold text-lg bg-white/60 hover:bg-white hover:border-black/25 transition-all duration-200"
              >
                See Sectors
              </button> */}
            </div>

            <div className="flex flex-wrap gap-10">
              {[
                // { value: '850+', label: 'Businesses' },
                // { value: '4', label: 'Industries' },
                { value: '5M+', label: 'Leads Managed' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl font-black text-[#1A1A1A]">{stat.value}</div>
                  <div className="text-sm text-slate-500 font-medium mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — mock dashboard */}
          <div className="relative hidden lg:block">
            <div className="relative rounded-3xl overflow-hidden border border-black/10 shadow-2xl bg-white">
              <div className="flex items-center gap-2 px-5 py-4 border-b border-black/8 bg-[#F5F1EB]">
                <span className="w-3 h-3 rounded-full bg-red-400" />
                <span className="w-3 h-3 rounded-full bg-yellow-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="ml-3 text-xs text-slate-400 font-mono">centra-crm.app/dashboard</span>
              </div>

              <div className="p-6 space-y-4 bg-[#F5F1EB]/40">
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Total Leads', value: '2,847', change: '+12%', bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600' },
                    { label: 'Applications', value: '641', change: '+8%', bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-600' },
                    { label: 'Revenue', value: '48L', change: '+24%', bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600' },
                  ].map((m) => (
                    <div key={m.label} className={`rounded-2xl p-4 ${m.bg} border ${m.border}`}>
                      <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{m.label}</div>
                      <div className="text-xl font-black text-[#1A1A1A]">{m.value}</div>
                      <div className={`text-xs ${m.text} font-bold mt-1`}>{m.change}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-black/8 bg-white p-4 h-28 flex items-end gap-1 overflow-hidden">
                  {[35, 52, 41, 70, 58, 85, 72, 91, 78, 95, 82, 100, 88, 110].map((h, i) => (
                    <div key={i} style={{ height: `${h * 0.85}%` }} className={`flex-1 rounded-t-sm ${i === 13 ? 'bg-[#1A1A1A]' : 'bg-black/10'}`} />
                  ))}
                </div>

                <div className="space-y-2">
                  {[
                    { name: 'Ananya Krishnan', program: 'MS Computer Science — USA', status: 'Applied', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
                    { name: 'Rohan Gupta', program: 'MBA — Canada', status: 'Counseling', bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-100' },
                    { name: 'Priya Nair', program: 'MBBS — Russia', status: 'Enrolled', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
                  ].map((lead) => (
                    <div key={lead.name} className="flex items-center justify-between rounded-xl px-4 py-3 bg-white border border-black/8 shadow-sm">
                      <div>
                        <div className="text-sm font-bold text-[#1A1A1A]">{lead.name}</div>
                        <div className="text-xs text-slate-400">{lead.program}</div>
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${lead.bg} ${lead.text} border ${lead.border}`}>{lead.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-6 bg-white border border-black/10 shadow-lg text-[#1A1A1A] text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              New enrollment — Ananya K.
            </div>
            <div className="absolute -top-4 -right-6 bg-white border border-black/10 shadow-lg text-[#1A1A1A] text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 animate-[floatBadge_4s_ease-in-out_infinite]">
              <span className={`w-5 h-5 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center`}>
                <IconBot />
              </span>
              AI drafted follow-up
            </div>
          </div>
        </div>
      </div>

      {/* <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-400">
        <span className="text-xs font-bold uppercase tracking-widest">Scroll</span>
        <div className="w-5 h-9 rounded-full border-2 border-black/20 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 rounded-full bg-black/40 animate-bounce" />
        </div>
      </div> */}

      <style jsx>{`
        @keyframes floatBadge { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
      `}</style>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   SECTORS
───────────────────────────────────────────────────────────── */

function SectorsSection() {
  const [activeCard, setActiveCard] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % SECTORS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeCard]);

  const s = SECTORS[activeCard];

  return (
    <section id="sectors" className="min-h-screen flex flex-col justify-center bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-[#F5F1EB] text-[#1A1A1A] text-xs font-bold uppercase tracking-widest mb-6">
            Built for Every Sector
          </span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#1A1A1A] tracking-tight mb-5">
            One CRM,{' '}
            <span className="relative">
              <span className="relative z-10">Any industry</span>
              <span className="absolute bottom-1 left-0 right-0 h-2.5 bg-purple-100 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Centra CRM adapts its terminology, workflows and dashboards to match your industry — so your team always feels right at home.
          </p>
        </div>

        {/* Outer Grid Panel */}
        <div className="rounded-3xl border border-black/10 bg-white overflow-hidden shadow-sm grid lg:grid-cols-2">
          
          {/* Left: Flower Petal Diagram */}
          <div className="p-8 lg:p-14 bg-slate-50 border-r border-black/5 flex items-center justify-center min-h-[460px]">
            <div className="relative w-80 h-80 flex items-center justify-center">
              
              {/* Central Hub Circle */}
              <div className="w-28 h-28 rounded-full bg-white shadow-lg border border-black/5 flex flex-col items-center justify-center z-20 text-center p-3 transition-transform duration-300 hover:scale-105">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Centra Core</span>
                <span className="text-xs font-black text-[#1A1A1A] leading-tight">Adaptive Hub</span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping mt-1.5" />
              </div>

              {/* Connecting background decorative SVG circles/rings */}
              <svg className="absolute w-full h-full text-slate-200/60 z-0 animate-[spin_40s_linear_infinite]" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 4" />
              </svg>

              {/* 4 Petals/Quadrants */}
              {SECTORS.map((sector, idx) => {
                const isActive = activeCard === idx;
                
                // Set custom styles depending on the active state
                let petalClass = "";
                let iconClass = "";

                if (idx === 0) { // Top-Left: Education
                  petalClass = "top-0 left-0 rounded-tl-3xl rounded-br-md";
                } else if (idx === 1) { // Top-Right: Real Estate
                  petalClass = "top-0 right-0 rounded-tr-3xl rounded-bl-md";
                } else if (idx === 2) { // Bottom-Right: Healthcare
                  petalClass = "bottom-0 right-0 rounded-br-3xl rounded-tl-md";
                } else { // Bottom-Left: Any Generic Business
                  petalClass = "bottom-0 left-0 rounded-bl-3xl rounded-tr-md";
                }

                if (isActive) {
                  petalClass += ` ${sector.avatarBg} text-white shadow-xl scale-105 border-transparent z-10`;
                  iconClass = "text-white scale-110";
                } else {
                  petalClass += " bg-white border-black/10 text-slate-500 hover:border-black/20 hover:scale-102 z-0";
                  iconClass = sector.accentText;
                }

                return (
                  <button
                    key={sector.key}
                    onClick={() => setActiveCard(idx)}
                    className={`absolute w-36 h-36 border p-5 flex flex-col items-center justify-center text-center transition-all duration-500 cursor-pointer ${petalClass}`}
                  >
                    <div className={`w-11 h-11 rounded-2xl bg-white/15 border border-white/10 flex items-center justify-center mb-3 transition-transform duration-300 ${isActive ? 'bg-white/10' : 'bg-slate-50'} ${iconClass}`}>
                      <sector.Icon />
                    </div>
                    <span className="text-xs font-black tracking-tight leading-tight">{sector.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active sector pipeline preview */}
          <div className="p-10 lg:p-14 bg-white flex flex-col justify-center">
            <div className="flex items-center justify-between mb-6">
              <div className="text-xs text-slate-400 uppercase tracking-widest font-bold">
                {s.label} Pipeline Preview
              </div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-50 border border-black/5 ${s.accentText}`}>
                Active Vertical
              </span>
            </div>
            <div className="space-y-4">
              {(s.key === 'EDUCATION'
                ? [['New Inquiry', 247, 90], ['Counseling', 180, 65], ['Applied', 116, 42], ['Enrolled', 78, 28]]
                : s.key === 'REAL_ESTATE'
                  ? [['New Prospect', 312, 90], ['Site Visit', 210, 65], ['Negotiation', 140, 45], ['Booked', 88, 30]]
                  : s.key === 'HEALTHCARE'
                    ? [['New Patient', 280, 90], ['Consultation', 195, 68], ['Under Treatment', 130, 46], ['Discharged', 92, 32]]
                    : [['New Lead', 350, 90], ['Qualified', 240, 68], ['Proposal', 160, 46], ['Closed', 110, 32]]
              ).map(([stage, count, pct]) => (
                <div key={String(stage)} className="flex items-center gap-3">
                  <div className="text-xs text-slate-500 w-28 text-right font-medium shrink-0">{stage}</div>
                  <div className="flex-1 rounded-full bg-slate-100 h-8 relative overflow-hidden border border-black/5">
                    <div className={`h-full rounded-full ${s.avatarBg} opacity-80`} style={{ width: `${pct}%` }} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-[#1A1A1A]">{count}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className={`mt-8 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ${s.accentBg} border ${s.accentBorder}`}>
              <span className={`w-2 h-2 rounded-full ${s.avatarBg} animate-pulse`} />
              <span className={`text-sm font-bold ${s.accentText}`}>{s.stat} already on Centra CRM</span>
            </div>
          </div>
          
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   FEATURES
───────────────────────────────────────────────────────────── */

function FeaturesSection() {
  const [activeTab, setActiveTab] = useState(0);
  const f = FEATURES[activeTab];

  return (
    <section id="features" className="min-h-screen flex flex-col justify-center bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-[#F5F1EB] text-[#1A1A1A] text-xs font-bold uppercase tracking-widest mb-6">
            Platform Features
          </span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#1A1A1A] tracking-tight mb-5">
            Everything your team needs,{' '}
            <span className="relative">
              <span className="relative z-10">in one place</span>
              <span className="absolute bottom-1 left-0 right-0 h-2.5 bg-blue-100 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            From first inquiry to visa approval — Centra CRM manages every step of the student journey with precision.
          </p>
        </div>

        <div className="flex justify-center mb-10">
          <div className="flex gap-2 p-1.5 rounded-2xl bg-[#F5F1EB] border border-black/8">
            {FEATURES.map((feat, i) => (
              <button
                key={feat.tab}
                onClick={() => setActiveTab(i)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${activeTab === i ? 'bg-[#1A1A1A] text-[#F5F1EB] shadow-sm' : 'text-slate-500 hover:text-[#1A1A1A] hover:bg-white'}`}
              >
                <span className={activeTab === i ? 'text-[#F5F1EB]' : feat.accentText}><feat.Icon /></span>
                <span className="hidden sm:inline">{feat.tab}</span>
              </button>
            ))}
          </div>
        </div>

        <div className={`rounded-3xl border border-black/10 overflow-hidden shadow-sm ${f.sectionBg} transition-all duration-300`}>
          <div className="grid lg:grid-cols-2 gap-0">
            <div className="p-10 lg:p-14 flex flex-col justify-center bg-white/60">
              <div className={`w-12 h-12 rounded-2xl ${f.accentBg} border ${f.accentBorder} flex items-center justify-center ${f.accentText} mb-5 shadow-sm`}>
                <f.Icon />
              </div>
              <h3 className="text-3xl font-black text-[#1A1A1A] leading-tight mb-4">{f.headline}</h3>
              <p className="text-slate-500 text-base leading-relaxed mb-7">{f.description}</p>
              <ul className="space-y-3">
                {f.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-3">
                    <span className={`w-5 h-5 rounded-full ${f.accentBg} border ${f.accentBorder} flex items-center justify-center flex-shrink-0 ${f.accentText}`}>
                      <IconCheck />
                    </span>
                    <span className="text-[#1A1A1A] font-medium text-sm">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hidden lg:flex items-center justify-center p-10 min-h-[400px]">
              <div className="w-full max-w-sm">
                {activeTab === 0 && (
                  <div className="bg-white rounded-2xl border border-black/10 shadow-sm p-6 space-y-4">
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Lead Pipeline</div>
                    {['New Inquiry', 'Counseling', 'Applied', 'Enrolled'].map((stage, si) => (
                      <div key={stage} className="flex items-center gap-3">
                        <div className="text-xs text-slate-500 w-24 text-right font-medium">{stage}</div>
                        <div className="flex-1 rounded-full bg-slate-100 h-7 relative overflow-hidden border border-black/5">
                          <div className={`h-full rounded-full ${f.accentDot} opacity-85`} style={{ width: `${[90, 65, 42, 28][si]}%` }} />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-black text-[#1A1A1A]">{[247, 180, 116, 78][si]}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === 1 && (
                  <div className="bg-white rounded-2xl border border-black/10 shadow-sm p-6 space-y-3">
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Application Tracker</div>
                    {[
                      { name: 'Ananya K. — MIT', progress: 85, status: 'Under Review', bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
                      { name: 'Rohan G. — UBC', progress: 60, status: 'Docs Pending', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
                      { name: 'Priya N. — AIIMS', progress: 100, status: 'Accepted', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-100' },
                    ].map((app) => (
                      <div key={app.name} className="rounded-xl bg-[#F5F1EB] border border-black/8 p-3.5">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-bold text-[#1A1A1A]">{app.name}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${app.bg} ${app.text} border ${app.border}`}>{app.status}</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                          <div className={`h-full rounded-full ${f.accentDot}`} style={{ width: `${app.progress}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === 2 && (
                  <div className="bg-white rounded-2xl border border-black/10 shadow-sm p-6">
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-4">Revenue Trend</div>
                    <div className="flex items-end gap-1.5 h-36 mb-3">
                      {[38, 55, 42, 70, 58, 82, 75, 91, 84, 100, 95, 110].map((h, i) => (
                        <div
                          key={i}
                          className={`flex-1 rounded-t ${i === 11 ? 'bg-[#1A1A1A]' : 'bg-black/10'}`}
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-slate-400 font-medium">
                      {['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m) => <span key={m}>{m}</span>)}
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      <span className="text-2xl font-black text-[#1A1A1A]">1.2Cr</span>
                      <span className="text-sm text-emerald-600 font-bold">+24% YoY</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   HOW IT WORKS
───────────────────────────────────────────────────────────── */

function HowItWorksSection() {
  return (
    <section id="how-it-works" className="min-h-screen flex flex-col justify-center bg-[#F5F1EB] py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="text-center mb-20">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-white text-[#1A1A1A] text-xs font-bold uppercase tracking-widest mb-6 shadow-sm">
            How It Works
          </span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#1A1A1A] tracking-tight mb-5">
            From lead to enrollment{' '}
            <span className="relative">
              <span className="relative z-10">in three steps</span>
              <span className="absolute bottom-1 left-0 right-0 h-2.5 bg-emerald-200 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">
            A process so smooth, your counselors will wonder how they ever managed without it.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-20">
          {STEPS.map((step, idx) => (
            <div key={step.number} className="relative group">
              <div className="rounded-3xl border border-black/8 bg-white p-8 shadow-sm hover:shadow-md hover:border-black/15 hover:-translate-y-1 transition-all duration-300">
                <div className="text-7xl font-black text-black/5 select-none mb-4 leading-none">{step.number}</div>
                <div className={`w-14 h-14 rounded-2xl ${step.accentBg} border ${step.accentBorder} flex items-center justify-center ${step.accentText} mb-5 shadow-sm`}>
                  <step.Icon />
                </div>
                <h3 className="text-xl font-black text-[#1A1A1A] mb-3">{step.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{step.description}</p>
                {idx < STEPS.length - 1 && (
                  <div className="hidden lg:flex absolute top-16 -right-3 z-10 w-6 h-6 rounded-full bg-[#1A1A1A] items-center justify-center shadow-md">
                    <IconChevronRight />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-6">Connects with your favourite platforms</p>
          <div className="flex flex-wrap justify-center gap-3.5 max-w-4xl mx-auto">
            {CONNECTORS.map((tool) => (
              <div
                key={tool.name}
                className={`flex items-center gap-3 px-5 py-3 rounded-2xl border border-black/10 bg-white text-slate-500 hover:text-[#1A1A1A] hover:border-black/20 transition-all duration-300 cursor-default shadow-sm hover:-translate-y-0.5 hover:shadow ${tool.color}`}
              >
                <span><tool.Icon /></span>
                <span>{tool.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   TESTIMONIALS
───────────────────────────────────────────────────────────── */

function TestimonialsSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActive((a) => (a + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const t = TESTIMONIALS[active];

  return (
    <section id="testimonials" className="min-h-screen flex flex-col justify-center bg-white py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-[#F5F1EB] text-[#1A1A1A] text-xs font-bold uppercase tracking-widest mb-6">
            Customer Stories
          </span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#1A1A1A] tracking-tight mb-5">
            Loved by{' '}
            <span className="relative">
              <span className="relative z-10">500+ consultancies</span>
              <span className="absolute bottom-1 left-0 right-0 h-2.5 bg-amber-200 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-lg text-slate-500 max-w-xl mx-auto">Real results from real teams who chose Centra CRM to run their business.</p>
        </div>

        <div className="max-w-4xl mx-auto mb-8">
          <div className="rounded-3xl border border-black/10 bg-[#F5F1EB] p-10 lg:p-14 shadow-sm relative overflow-hidden transition-all duration-300">
            <div className={`absolute top-0 left-0 right-0 h-1 ${t.avatarBg} rounded-t-3xl`} />
            <div className="flex items-start gap-5 mb-8">
              <div className={`w-14 h-14 rounded-2xl ${t.avatarBg} flex items-center justify-center text-white font-black text-lg flex-shrink-0 shadow-sm`}>{t.avatar}</div>
              <div>
                <div className="text-lg font-black text-[#1A1A1A]">{t.name}</div>
                <div className="text-slate-500 text-sm font-medium">{t.role}</div>
                <Stars count={t.stars} />
              </div>
              <div className="ml-auto hidden sm:block">
                <span className={`px-4 py-2 rounded-xl ${t.accentBg} ${t.accentText} border ${t.accentBorder} text-sm font-bold`}>{t.highlight}</span>
              </div>
            </div>
            <p className="text-xl lg:text-2xl text-[#1A1A1A] leading-relaxed font-medium italic">"{t.text}"</p>
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-8">
          {TESTIMONIALS.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} className={`rounded-full transition-all duration-300 ${i === active ? 'w-8 h-2 bg-[#1A1A1A]' : 'w-2 h-2 bg-black/15 hover:bg-black/30'}`} />
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((testimonial, i) => (
            <button key={testimonial.name} onClick={() => setActive(i)} className={`text-left rounded-2xl border p-6 transition-all duration-200 cursor-pointer ${i === active ? 'border-black/20 bg-[#F5F1EB] shadow-sm' : 'border-black/8 bg-white hover:bg-[#F5F1EB]/50 hover:border-black/12'}`}>
              <Stars count={testimonial.stars} />
              <p className="text-slate-600 text-sm leading-relaxed mt-3 mb-4 line-clamp-3">"{testimonial.text}"</p>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${testimonial.avatarBg} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>{testimonial.avatar}</div>
                <div>
                  <div className="text-[#1A1A1A] text-sm font-bold">{testimonial.name}</div>
                  <div className="text-slate-400 text-xs">{testimonial.role}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   PRICING
───────────────────────────────────────────────────────────── */

function PricingSection() {
  const [showCompare, setShowCompare] = useState(false);
  const [billingYearly, setBillingYearly] = useState(false);

  return (
    <section id="pricing" className="min-h-screen flex flex-col justify-center bg-[#F5F1EB] py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 w-full">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/10 bg-white text-[#1A1A1A] text-xs font-bold uppercase tracking-widest mb-6 shadow-sm">
            Transparent Pricing
          </span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#1A1A1A] tracking-tight mb-5">
            Plans that{' '}
            <span className="relative">
              <span className="relative z-10">grow with you</span>
              <span className="absolute bottom-1 left-0 right-0 h-2.5 bg-blue-100 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-lg text-slate-500 max-w-xl mx-auto mb-8">Start free for 14 days. No credit card needed. Cancel anytime.</p>

          <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white border border-black/10 shadow-sm">
            <button onClick={() => setBillingYearly(false)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all ${!billingYearly ? 'bg-[#1A1A1A] text-[#F5F1EB] shadow-sm' : 'text-slate-500 hover:text-[#1A1A1A]'}`}>Monthly</button>
            <button onClick={() => setBillingYearly(true)} className={`px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${billingYearly ? 'bg-[#1A1A1A] text-[#F5F1EB] shadow-sm' : 'text-slate-500 hover:text-[#1A1A1A]'}`}>
              Yearly
              <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full font-black">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {TIERS.map((tier) => {
            const monthlyNum = tier.price ? parseInt(tier.price.replace(',', '')) : null;
            const displayPrice = billingYearly && monthlyNum
              ? Math.round(monthlyNum * 0.8).toLocaleString('en-IN')
              : tier.price;

            return (
              <div key={tier.name} className={`relative rounded-3xl border ${tier.cardBorder} p-7 flex flex-col bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${tier.featured ? 'ring-2 ring-blue-600/20 shadow-md' : ''}`}>
                {tier.badge && (
                  <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full ${tier.avatarBg} text-white text-xs font-black whitespace-nowrap shadow-sm`}>{tier.badge}</div>
                )}
                <div className={`w-10 h-10 rounded-xl ${tier.avatarBg} flex items-center justify-center text-white font-black text-sm mb-4 shadow-sm`}>{tier.name[0]}</div>
                <div className="text-[#1A1A1A] font-black text-xl mb-1">{tier.name}</div>
                <div className="text-slate-400 text-sm mb-5">{tier.tagline}</div>

                <div className="mb-5">
                  {displayPrice ? (
                    <>
                      <span className="text-sm text-slate-500 mr-0.5">Rs.</span>
                      <span className="text-4xl font-black text-[#1A1A1A]">{displayPrice}</span>
                      {tier.period && <span className="text-slate-400 text-sm ml-1">{tier.period}</span>}
                      {billingYearly && monthlyNum && (
                        <div className="text-xs text-emerald-600 font-semibold mt-1">was Rs.{tier.price}{tier.period}</div>
                      )}
                    </>
                  ) : (
                    <span className="text-3xl font-black text-[#1A1A1A]">Let's Talk</span>
                  )}
                </div>

                <div className="h-px bg-black/8 mb-5" />

                <ul className="space-y-2.5 mb-8 flex-1">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {feat}
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.name === 'Custom' ? 'mailto:sales@centracrm.in' : '/auth/signup'}
                  className={`w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 hover:scale-[1.02] shadow-sm ${tier.btnClass}`}
                >
                  {tier.name === 'Custom' ? 'Contact Sales' : 'Get Started Free'}
                  <IconArrowRight />
                </Link>
              </div>
            );
          })}
        </div>

        <div className="text-center mb-6">
          <button
            onClick={() => setShowCompare(!showCompare)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl border border-black/12 bg-white text-[#1A1A1A] font-semibold text-sm hover:bg-[#F5F1EB] hover:shadow-sm transition-all shadow-sm"
          >
            {showCompare ? 'Hide' : 'Compare'} all features
            <IconChevronDown rotate={showCompare} />
          </button>
        </div>

        {showCompare && (
          <div className="rounded-3xl border border-black/10 overflow-hidden bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-black/8 bg-[#F5F1EB]">
                    <th className="text-left px-6 py-5 text-slate-500 font-bold text-xs uppercase tracking-widest w-56">Feature</th>
                    {TIERS.map((tier) => (
                      <th key={tier.name} className="px-6 py-5 text-center">
                        <div className={`inline-flex items-center justify-center w-8 h-8 rounded-xl ${tier.avatarBg} text-white text-xs font-black shadow-sm`}>{tier.name[0]}</div>
                        <div className="text-[#1A1A1A] font-black text-sm mt-1">{tier.name}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row, ri) => (
                    <tr key={row.feature} className={`border-b border-black/5 transition-colors ${ri % 2 === 0 ? 'bg-[#F5F1EB]/30' : 'bg-white'} hover:bg-blue-50/30`}>
                      <td className="px-6 py-4 text-[#1A1A1A] font-semibold text-sm">{row.feature}</td>
                      <td className="px-6 py-4 text-center"><CheckCell ok={row.basic} /></td>
                      <td className="px-6 py-4 text-center"><CheckCell ok={row.growth} /></td>
                      <td className="px-6 py-4 text-center"><CheckCell ok={row.enterprise} /></td>
                      <td className="px-6 py-4 text-center"><CheckCell ok={row.custom} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   CTA + FOOTER
───────────────────────────────────────────────────────────── */

function CtaSection() {
  return (
    <section id="cta" className="min-h-screen flex flex-col justify-between bg-white">
      <div className="flex-1 flex items-center justify-center py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.25]" style={{ backgroundImage: 'radial-gradient(circle, #1A1A1A 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-emerald-100/40 blur-3xl pointer-events-none" />

        <div className="relative text-center max-w-3xl mx-auto px-6">
          <div className="w-20 h-20 rounded-3xl bg-[#F5F1EB] border border-black/10 shadow-md flex items-center justify-center mx-auto mb-8 text-[#1A1A1A]">
            <IconGrad />
          </div>
          <h2 className="text-5xl lg:text-6xl font-black text-[#1A1A1A] tracking-tight leading-tight mb-8">
            Ready to transform
            <br />
            <span className="relative">
              <span className="relative z-10">your consultancy?</span>
              <span className="absolute bottom-1 left-0 right-0 h-3 bg-blue-100 -z-0 rounded-sm" />
            </span>
          </h2>
          <p className="text-xl text-slate-500 leading-relaxed mb-12 max-w-2xl mx-auto">
            Join 500+ education consultancies who already use Centra CRM to manage their entire student journey — from first inquiry to enrollment.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#1A1A1A] text-[#F5F1EB] font-black text-lg shadow-md hover:bg-[#2A2A2A] hover:shadow-lg hover:scale-[1.03] transition-all duration-200 w-full sm:w-auto justify-center"
            >
              Start Free — 14 Days <IconArrowRight />
            </Link>
            <a
              href="mailto:sales@centracrm.in"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-black/15 text-[#1A1A1A] font-bold text-lg hover:bg-[#F5F1EB] hover:border-black/25 transition-all duration-200 w-full sm:w-auto justify-center"
            >
              Talk to Sales
            </a>
          </div>
          <p className="text-slate-400 text-sm">No credit card required &nbsp;·&nbsp; Free setup &nbsp;·&nbsp; Cancel anytime</p>
        </div>
      </div>

      <footer className="border-t border-black/8 py-10 px-6 bg-[#F5F1EB]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1A1A1A] flex items-center justify-center text-[#F5F1EB] font-black text-sm shadow-sm">C</div>
              <span className="text-[#1A1A1A] font-black text-lg">Centra CRM</span>
            </div>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-slate-400">
              {['Features', 'Pricing', 'Blog', 'Docs', 'Support', 'Privacy', 'Terms'].map((link) => (
                <a key={link} href="#" className="hover:text-[#1A1A1A] transition-colors font-medium">{link}</a>
              ))}
            </div>
            <div className="text-slate-400 text-sm font-medium">© 2026 Centra CRM. Made in India</div>
          </div>
        </div>
      </footer>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────
   ROOT PAGE
───────────────────────────────────────────────────────────── */

export default function LandingPage() {
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = NAV_SECTIONS.findIndex((s) => s.id === entry.target.id);
            if (idx !== -1) setActiveSection(idx);
          }
        });
      },
      { threshold: 0.4 }
    );
    NAV_SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="font-['Inter',sans-serif]" style={{ background: '#F5F1EB' }}>
      <TopNav activeSection={activeSection} />
      <DotNav active={activeSection} onNavigate={scrollTo} />
      <HeroSection />
      <SectorsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TestimonialsSection />
      <PricingSection />
      <CtaSection />
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        html { scroll-behavior: smooth; }
        * { box-sizing: border-box; }
        body { margin: 0; }
      `}</style>
    </div>
  );
}
