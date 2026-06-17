
'use client';

import React, { useState, useRef, useCallback } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { useReportStore } from '@/store/useReportStore';
import { useAuthStore } from '@/store/auth.store';
import { useLeadStore } from '@/store/useLeadStore';
import {
  Users, TrendingUp, Target, DollarSign, Bell, BarChart3,
  MessageSquare, Download, ArrowUpRight, ArrowDownRight,
  CheckCircle, Clock, AlertCircle, Phone, Mail, Zap, Eye,
  Star, Activity, Loader2, Building2, HeartPulse, GraduationCap,
  Megaphone, Radio, Globe, MousePointerClick,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, LineChart, Line,
  PieChart as RechartPie, Pie, Cell, Legend,
} from 'recharts';

// ─── Tab Accent Colors ────────────────────────────────────────────────────────
const TAB_COLORS = {
  leads:         { accent: '#6366F1', light: '#EEF2FF', chart1: '#6366F1', chart2: '#A5B4FC' },
  communication: { accent: '#0D9488', light: '#F0FDF9', chart1: '#0D9488', chart2: '#5EEAD4' },
  finance:       { accent: '#059669', light: '#ECFDF5', chart1: '#059669', chart2: '#6EE7B7' },
  notifications: { accent: '#D97706', light: '#FFFBEB', chart1: '#D97706', chart2: '#FCD34D' },
  sales:         { accent: '#7C3AED', light: '#F5F3FF', chart1: '#7C3AED', chart2: '#C4B5FD' },
  campaign:      { accent: '#DC2626', light: '#FEF2F2', chart1: '#DC2626', chart2: '#FCA5A5' },
  marketing:     { accent: '#0EA5E9', light: '#F0F9FF', chart1: '#0EA5E9', chart2: '#7DD3FC' },
};

const STAGE_LABEL_MAP: Record<string, Record<string, string>> = {
  EDUCATION: {
    'Leads': 'Leads',
    'Counseling': 'Counseling',
    'Applications': 'Applications',
    'Admissions': 'Admissions',
  },
  REAL_ESTATE: {
    'Leads': 'Prospects',
    'Counseling': 'Site Visits',
    'Applications': 'Bookings',
    'Admissions': 'Deals Closed',
  },
  HEALTHCARE: {
    'Leads': 'Patients',
    'Counseling': 'Consultations',
    'Applications': 'Treatments',
    'Admissions': 'Admissions',
  },
  GENERIC: {
    'Leads': 'Leads',
    'Counseling': 'Interactions',
    'Applications': 'Offerings',
    'Admissions': 'Closed',
  }
};

// ─── Sector Config Types ──────────────────────────────────────────────────────
interface FunnelStage   { stage: string; count: number; }
interface MonthlyPoint  { month: string; value: number; }
interface SourcePoint   { name: string; value: number; }
interface TopSource     { source: string; count: number; pct: number; }
interface PieMixItem    { name: string; value: number; }
interface RevenuePoint  { month: string; revenue: number; collected: number; }
interface TxnItem       { person: string; ref: string; amount: string; status: string; date: string; }
interface SalesPoint    { month: string; sales: number; target: number; }
interface PipelineStage { stage: string; count: number; value: number; }
interface AgentItem     { name: string; closed: number; revenue: number; }

interface CampaignKpi { label: string; value: string; change: string; up: boolean; icon: any; }
interface CampaignRow { name: string; channel: string; status: string; sent: number; delivered: number; opened: number; converted: number; }
interface CampaignMonthlyPoint { month: string; leads: number; }
interface CampaignChannelMix { name: string; value: number; }

interface MarketingKpi { label: string; value: string; change: string; up: boolean; icon: any; }
interface MarketingChannelROI { channel: string; spend: number; leads: number; cpl: number; roi: number; }
interface MarketingMonthlySpendLeads { month: string; spend: number; leads: number; }
interface MarketingKeyword { keyword: string; clicks: number; impressions: number; ctr: number; }

interface SectorCfg {
  pageTitle: string; pageSubtitle: string; pageIcon: any;
  leadsTab: string; financeTab: string; salesTab: string;
  totalLeadsLabel: string; conversionLabel: string; newThisMonthLabel: string;
  funnelTitle: string; funnelSubtitle: string;
  monthlyLabel: string; monthlySubtitle: string;
  sourceTitle: string; channelRankTitle: string;
  revenueLabel: string; collectedLabel: string; pendingLabel: string; overdueLabel: string;
  revenueTrendTitle: string; revenueTrendSubtitle: string;
  paymentMixTitle: string; paymentMixSubtitle: string;
  txnTableTitle: string; txnTableSubtitle: string; col1: string; col2: string;
  salesKpi1Label: string; salesKpi2Label: string; salesKpi3Label: string; salesKpi4Label: string;
  salesVsTargetTitle: string; salesVsTargetSubtitle: string;
  pipelineTitle: string;
  leaderboardTitle: string; leaderboardSubtitle: string; dealLabel: string;
  // Campaigns Tab (stays mock)
  campaignKpis: CampaignKpi[];
  campaignRows: CampaignRow[];
  campaignMonthlyData: CampaignMonthlyPoint[];
  campaignChannelMix: CampaignChannelMix[];
  campaignMonthlyTitle: string;
  // Marketing Tab (stays mock)
  marketingKpis: MarketingKpi[];
  marketingChannelROI: MarketingChannelROI[];
  marketingMonthlySpendLeads: MarketingMonthlySpendLeads[];
  marketingTopKeywords: MarketingKeyword[];
  marketingSpendVsLeadsTitle: string;
  marketingSourceMixTitle: string;
  marketingRoiTitle: string;
}

// ─── Sector Config — drives labels and mock data for Campaign/Marketing only ─
const SECTOR_CONFIG = {
  GENERIC: {
    pageTitle: 'Reports & Analytics',
    pageSubtitle: 'Unified insights across your institution',
    pageIcon: GraduationCap,
    leadsTab: 'Lead Generation',
    financeTab: 'Finance',
    salesTab: 'Sales',
    totalLeadsLabel: 'Total Leads',
    conversionLabel: 'Enrolment Rate',
    newThisMonthLabel: 'New This Month',
    funnelTitle: 'Enrollment Funnel',
    funnelSubtitle: 'Lead to enrolment conversion',
    monthlyLabel: 'Monthly Lead Volume',
    monthlySubtitle: 'New leads generated per month',
    sourceTitle: 'Lead Source Distribution',
    channelRankTitle: 'Top Acquisition Channels',
    revenueLabel: 'Total Revenue',
    collectedLabel: 'Collected',
    pendingLabel: 'Pending',
    overdueLabel: 'Overdue',
    revenueTrendTitle: 'Revenue vs Collected',
    revenueTrendSubtitle: 'Monthly fee collection performance',
    paymentMixTitle: 'Payment Mix',
    paymentMixSubtitle: 'How students are paying',
    txnTableTitle: 'Recent Student Transactions',
    txnTableSubtitle: 'Latest payment activity',
    col1: 'Student', col2: 'Program',
    salesKpi1Label: 'Total Collections',
    salesKpi2Label: 'Enrolments',
    salesKpi3Label: 'Avg. Fee',
    salesKpi4Label: 'Pipeline Value',
    salesVsTargetTitle: 'Monthly Collections',
    salesVsTargetSubtitle: 'Monthly revenue from successful payments',
    pipelineTitle: 'Enrollment Pipeline',
    leaderboardTitle: 'Counselor Leaderboard',
    leaderboardSubtitle: 'Top performers by enrolments',
    dealLabel: 'enrolments',
    campaignKpis: [
      { label: 'Total Campaigns', value: '48', change: '+6', up: true, icon: Megaphone },
      { label: 'Active Campaigns', value: '12', change: '+3', up: true, icon: Radio },
      { label: 'Leads Generated', value: '1,248', change: '+22%', up: true, icon: Users },
      { label: 'Avg. Open Rate', value: '61.4%', change: '+4.2%', up: true, icon: Eye },
    ],
    campaignRows: [
      { name: 'Summer Intake 2026', channel: 'WhatsApp', status: 'COMPLETED', sent: 2400, delivered: 2280, opened: 1640, converted: 142 },
      { name: 'Open House Invite', channel: 'Email', status: 'IN_PROGRESS', sent: 3200, delivered: 3100, opened: 1980, converted: 88 },
      { name: 'Scholarship Alert', channel: 'SMS', status: 'COMPLETED', sent: 1800, delivered: 1750, opened: 1200, converted: 64 },
      { name: 'Webinar: MBA 2026', channel: 'Email', status: 'SCHEDULED', sent: 0, delivered: 0, opened: 0, converted: 0 },
      { name: 'Festival Offer', channel: 'WhatsApp', status: 'COMPLETED', sent: 4100, delivered: 3950, opened: 2800, converted: 210 },
    ],
    campaignMonthlyData: [
      { month: 'Jan', leads: 68 }, { month: 'Feb', leads: 94 }, { month: 'Mar', leads: 82 },
      { month: 'Apr', leads: 118 }, { month: 'May', leads: 104 }, { month: 'Jun', leads: 138 },
    ],
    campaignChannelMix: [{ name: 'WhatsApp', value: 54 }, { name: 'Email', value: 34 }, { name: 'SMS', value: 12 }],
    campaignMonthlyTitle: 'Monthly Leads from Campaigns',
    marketingKpis: [
      { label: 'Total Reach', value: '2.4L', change: '+31%', up: true, icon: Globe },
      { label: 'Total Clicks', value: '18,240', change: '+18%', up: true, icon: MousePointerClick },
      { label: 'Click Rate', value: '7.6%', change: '+1.4%', up: true, icon: TrendingUp },
      { label: 'Cost Per Lead', value: '₹186', change: '-12%', up: true, icon: DollarSign },
    ],
    marketingChannelROI: [
      { channel: 'Meta Ads', spend: 48000, leads: 320, cpl: 150, roi: 4.2 },
      { channel: 'Google Ads', spend: 62000, leads: 280, cpl: 221, roi: 3.1 },
      { channel: 'WhatsApp', spend: 12000, leads: 410, cpl: 29, roi: 8.6 },
      { channel: 'Email', spend: 8000, leads: 180, cpl: 44, roi: 6.4 },
      { channel: 'Organic SEO', spend: 15000, leads: 240, cpl: 62, roi: 5.8 },
    ],
    marketingMonthlySpendLeads: [
      { month: 'Jan', spend: 85000, leads: 142 }, { month: 'Feb', spend: 96000, leads: 168 },
      { month: 'Mar', spend: 78000, leads: 148 }, { month: 'Apr', spend: 110000, leads: 204 },
    ],
    marketingTopKeywords: [
      { keyword: 'MBA admission 2026', clicks: 2840, impressions: 38000, ctr: 7.5 },
      { keyword: 'BBA colleges near me', clicks: 2210, impressions: 30000, ctr: 7.4 },
      { keyword: 'engineering college', clicks: 1880, impressions: 28000, ctr: 6.7 },
    ],
    marketingSpendVsLeadsTitle: 'Monthly Spend vs Leads',
    marketingSourceMixTitle: 'Source Mix',
    marketingRoiTitle: 'Channel ROI Breakdown',
  },
  REAL_ESTATE: {
    pageTitle: 'Business Intelligence',
    pageSubtitle: 'Unified insights across your real estate operations',
    pageIcon: Building2,
    leadsTab: 'Prospect Generation',
    financeTab: 'Revenue',
    salesTab: 'Sales',
    totalLeadsLabel: 'Total Prospects',
    conversionLabel: 'Booking Rate',
    newThisMonthLabel: 'New This Month',
    funnelTitle: 'Booking Funnel',
    funnelSubtitle: 'Prospect to booking conversion',
    monthlyLabel: 'Monthly Prospect Volume',
    monthlySubtitle: 'New prospects generated per month',
    sourceTitle: 'Prospect Source Distribution',
    channelRankTitle: 'Top Lead Channels',
    revenueLabel: 'Total Booking Value',
    collectedLabel: 'Received',
    pendingLabel: 'Pending',
    overdueLabel: 'Overdue',
    revenueTrendTitle: 'Booking Revenue vs Received',
    revenueTrendSubtitle: 'Monthly payment collection performance',
    paymentMixTitle: 'Payment Mix',
    paymentMixSubtitle: 'How clients are paying',
    txnTableTitle: 'Recent Client Payments',
    txnTableSubtitle: 'Latest transaction activity',
    col1: 'Client', col2: 'Property',
    salesKpi1Label: 'Total Sales Value',
    salesKpi2Label: 'Bookings',
    salesKpi3Label: 'Avg. Deal Size',
    salesKpi4Label: 'Pipeline Value',
    salesVsTargetTitle: 'Monthly Collections',
    salesVsTargetSubtitle: 'Monthly revenue from successful payments',
    pipelineTitle: 'Booking Pipeline',
    leaderboardTitle: 'Agent Leaderboard',
    leaderboardSubtitle: 'Top performers by bookings closed',
    dealLabel: 'bookings',
    campaignKpis: [
      { label: 'Total Campaigns', value: '36', change: '+4', up: true, icon: Megaphone },
      { label: 'Active Campaigns', value: '8', change: '+2', up: true, icon: Radio },
      { label: 'Prospects Generated', value: '842', change: '+18%', up: true, icon: Users },
      { label: 'Avg. Open Rate', value: '65.2%', change: '+5.1%', up: true, icon: Eye },
    ],
    campaignRows: [
      { name: 'Luxury Villas Launch', channel: 'WhatsApp', status: 'COMPLETED', sent: 1500, delivered: 1420, opened: 1080, converted: 84 },
      { name: 'Site Visit Invitation', channel: 'Email', status: 'IN_PROGRESS', sent: 2800, delivered: 2700, opened: 1720, converted: 56 },
      { name: 'Festive Booking Offer', channel: 'SMS', status: 'COMPLETED', sent: 1200, delivered: 1150, opened: 780, converted: 42 },
    ],
    campaignMonthlyData: [
      { month: 'Jan', leads: 42 }, { month: 'Feb', leads: 58 }, { month: 'Mar', leads: 52 },
      { month: 'Apr', leads: 74 }, { month: 'May', leads: 68 }, { month: 'Jun', leads: 88 },
    ],
    campaignChannelMix: [{ name: 'WhatsApp', value: 60 }, { name: 'Email', value: 28 }, { name: 'SMS', value: 12 }],
    campaignMonthlyTitle: 'Monthly Prospects from Campaigns',
    marketingKpis: [
      { label: 'Total Reach', value: '1.8L', change: '+24%', up: true, icon: Globe },
      { label: 'Total Clicks', value: '12,410', change: '+15%', up: true, icon: MousePointerClick },
      { label: 'Click Rate', value: '6.8%', change: '+0.9%', up: true, icon: TrendingUp },
      { label: 'Cost Per Prospect', value: '₹1,450', change: '-8%', up: true, icon: DollarSign },
    ],
    marketingChannelROI: [
      { channel: 'Property Portals', spend: 180000, leads: 120, cpl: 1500, roi: 4.8 },
      { channel: 'Google Ads', spend: 220000, leads: 140, cpl: 1571, roi: 3.6 },
      { channel: 'Meta Ads', spend: 140000, leads: 160, cpl: 875, roi: 5.2 },
    ],
    marketingMonthlySpendLeads: [
      { month: 'Jan', spend: 250000, leads: 74 }, { month: 'Feb', spend: 280000, leads: 88 },
      { month: 'Mar', spend: 240000, leads: 78 }, { month: 'Apr', spend: 320000, leads: 110 },
    ],
    marketingTopKeywords: [
      { keyword: 'luxury apartments for sale', clicks: 1840, impressions: 24000, ctr: 7.6 },
      { keyword: 'flats near metro station', clicks: 1520, impressions: 21000, ctr: 7.2 },
      { keyword: 'buy 3 BHK villa', clicks: 1180, impressions: 18000, ctr: 6.5 },
    ],
    marketingSpendVsLeadsTitle: 'Monthly Spend vs Prospects',
    marketingSourceMixTitle: 'Source Mix',
    marketingRoiTitle: 'Channel ROI Breakdown',
  },
  HEALTHCARE: {
    pageTitle: 'Clinical Analytics',
    pageSubtitle: 'Unified insights across your healthcare practice',
    pageIcon: HeartPulse,
    leadsTab: 'Patient Pipeline',
    financeTab: 'Billing',
    salesTab: 'Performance',
    totalLeadsLabel: 'Total Patient Leads',
    conversionLabel: 'Admission Rate',
    newThisMonthLabel: 'New This Month',
    funnelTitle: 'Patient Funnel',
    funnelSubtitle: 'Lead to admission conversion',
    monthlyLabel: 'Monthly Patient Leads',
    monthlySubtitle: 'New patient leads per month',
    sourceTitle: 'Patient Referral Distribution',
    channelRankTitle: 'Top Referral Channels',
    revenueLabel: 'Total Billing',
    collectedLabel: 'Collected',
    pendingLabel: 'Pending',
    overdueLabel: 'Overdue',
    revenueTrendTitle: 'Billing vs Collected',
    revenueTrendSubtitle: 'Monthly billing performance',
    paymentMixTitle: 'Payment Mix',
    paymentMixSubtitle: 'How patients are paying',
    txnTableTitle: 'Recent Patient Billing',
    txnTableSubtitle: 'Latest billing activity',
    col1: 'Patient', col2: 'Service',
    salesKpi1Label: 'Total Billing',
    salesKpi2Label: 'Admissions',
    salesKpi3Label: 'Avg. Bill Value',
    salesKpi4Label: 'Active Cases',
    salesVsTargetTitle: 'Monthly Collections',
    salesVsTargetSubtitle: 'Monthly revenue from successful payments',
    pipelineTitle: 'Patient Stage Overview',
    leaderboardTitle: 'Staff Leaderboard',
    leaderboardSubtitle: 'Top performers by patients handled',
    dealLabel: 'patients',
    campaignKpis: [
      { label: 'Total Campaigns', value: '32', change: '+5', up: true, icon: Megaphone },
      { label: 'Active Campaigns', value: '6', change: '+1', up: true, icon: Radio },
      { label: 'Patients Registered', value: '612', change: '+15%', up: true, icon: Users },
      { label: 'Avg. Open Rate', value: '58.7%', change: '+3.8%', up: true, icon: Eye },
    ],
    campaignRows: [
      { name: 'Free Wellness Camp', channel: 'WhatsApp', status: 'COMPLETED', sent: 1800, delivered: 1720, opened: 1240, converted: 110 },
      { name: 'Cardiology Screening', channel: 'Email', status: 'IN_PROGRESS', sent: 2200, delivered: 2120, opened: 1320, converted: 45 },
    ],
    campaignMonthlyData: [
      { month: 'Jan', leads: 34 }, { month: 'Feb', leads: 48 }, { month: 'Mar', leads: 42 },
      { month: 'Apr', leads: 58 }, { month: 'May', leads: 51 }, { month: 'Jun', leads: 68 },
    ],
    campaignChannelMix: [{ name: 'WhatsApp', value: 50 }, { name: 'Email', value: 32 }, { name: 'SMS', value: 18 }],
    campaignMonthlyTitle: 'Monthly Patients from Campaigns',
    marketingKpis: [
      { label: 'Total Reach', value: '1.4L', change: '+18%', up: true, icon: Globe },
      { label: 'Total Clicks', value: '9,840', change: '+12%', up: true, icon: MousePointerClick },
      { label: 'Click Rate', value: '7.0%', change: '+1.1%', up: true, icon: TrendingUp },
      { label: 'Cost Per Patient', value: '₹480', change: '-10%', up: true, icon: DollarSign },
    ],
    marketingChannelROI: [
      { channel: 'Doctor Referrals', spend: 45000, leads: 150, cpl: 300, roi: 6.2 },
      { channel: 'Google Ads', spend: 54000, leads: 110, cpl: 490, roi: 3.8 },
    ],
    marketingMonthlySpendLeads: [
      { month: 'Jan', spend: 120000, leads: 58 }, { month: 'Feb', spend: 140000, leads: 72 },
      { month: 'Mar', spend: 128000, leads: 64 }, { month: 'Apr', spend: 165000, leads: 88 },
    ],
    marketingTopKeywords: [
      { keyword: 'best cardiologist near me', clicks: 1420, impressions: 18000, ctr: 7.8 },
      { keyword: 'private hospital admission', clicks: 1210, impressions: 16000, ctr: 7.5 },
    ],
    marketingSpendVsLeadsTitle: 'Monthly Spend vs Patients',
    marketingSourceMixTitle: 'Source Mix',
    marketingRoiTitle: 'Channel ROI Breakdown',
  },
} satisfies Record<string, SectorCfg>;

type Cfg = SectorCfg;

// ─── Formatters ───────────────────────────────────────────────────────────────
const fmtRupee = (v: number) =>
  v >= 10000000 ? `₹${(v / 10000000).toFixed(1)}Cr` :
  v >= 100000   ? `₹${(v / 100000).toFixed(1)}L`    :
  v >= 1000     ? `₹${(v / 1000).toFixed(0)}k`      :
  `₹${v}`;

const tooltipStyle = {
  contentStyle: { background: '#fff', border: '1px solid #E8E3DC', borderRadius: 10, fontSize: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' },
};

// ─── Shared UI ────────────────────────────────────────────────────────────────
function KpiCard({ label, value, change, up, icon: Icon, accent, light }: any) {
  return (
    <div className="bg-white border border-black/6 rounded-[16px] p-5 flex flex-col gap-3 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-[10px] flex items-center justify-center" style={{ background: light }}>
          <Icon size={18} style={{ color: accent }} />
        </div>
        <span className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
          up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
          {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}{change}
        </span>
      </div>
      <div>
        <p className="text-[22px] font-bold text-[#1A1A1A] tracking-tight leading-none">{value}</p>
        <p className="text-xs text-[#888] mt-1 font-medium">{label}</p>
      </div>
    </div>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-white border border-black/6 rounded-[16px] p-6 ${className}`}>{children}</div>;
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h3 className="text-[14px] font-bold text-[#1A1A1A]">{title}</h3>
      {subtitle && <p className="text-[11px] text-[#999] mt-0.5">{subtitle}</p>}
    </div>
  );
}

function Legend2({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-[#666]">
      <span className="w-3 h-3 rounded-sm inline-block flex-shrink-0" style={{ background: color }} />
      {label}
    </span>
  );
}

function TabSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => (
          <div key={i} className="bg-white border border-black/6 rounded-[16px] p-5 h-28">
            <div className="w-10 h-10 rounded-[10px] bg-[#F5F1EB] mb-3" />
            <div className="h-5 bg-[#F5F1EB] rounded w-2/3 mb-2" />
            <div className="h-3 bg-[#F5F1EB] rounded w-1/2" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-black/6 rounded-[16px] p-6 h-64">
          <div className="h-4 bg-[#F5F1EB] rounded w-1/3 mb-2" />
          <div className="h-3 bg-[#F5F1EB] rounded w-1/2 mb-6" />
          <div className="h-40 bg-[#F5F1EB] rounded" />
        </div>
        <div className="bg-white border border-black/6 rounded-[16px] p-6 h-64">
          <div className="h-4 bg-[#F5F1EB] rounded w-1/3 mb-2" />
          <div className="h-3 bg-[#F5F1EB] rounded w-1/2 mb-6" />
          <div className="h-40 bg-[#F5F1EB] rounded" />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-[#AAA]">
      <BarChart3 size={36} className="mb-3 opacity-40" />
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

const PIE_COLORS_FINANCE   = ['#059669', '#6EE7B7', '#A7F3D0', '#D1FAE5'];
const PIE_COLORS_NOTIF     = ['#D97706', '#FBBF24', '#FCD34D', '#FDE68A', '#FEF3C7'];
const PIE_COLORS_CAMPAIGN  = ['#0D9488', '#6366F1', '#D97706'];
const PIE_COLORS_MARKETING = ['#0EA5E9', '#6366F1', '#0D9488', '#059669', '#7C3AED'];
const PIE_COLORS_COMM      = ['#0D9488', '#5EEAD4', '#6366F1', '#A5B4FC', '#D97706', '#FCD34D'];

// ─── Helper: aggregate daily leads → monthly ─────────────────────────────────
function dailyToMonthly(dailyLeads: { date: string; count: number }[]): { month: string; value: number }[] {
  const monthMap: Record<string, number> = {};
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  dailyLeads.forEach(d => {
    const m = months[new Date(d.date).getMonth()];
    monthMap[m] = (monthMap[m] || 0) + d.count;
  });
  return Object.entries(monthMap).map(([month, value]) => ({ month, value }));
}

// ─── Lead Generation Tab ─────────────────────────────────────────────────────
function LeadGenReport({ cfg, sector, funnelData, leadStats, loading }: { cfg: Cfg; sector: string; funnelData: any[]; leadStats: any; loading: boolean }) {
  const C = TAB_COLORS.leads;

  if (loading) return <TabSkeleton />;

  const funnelStages: FunnelStage[] = funnelData.length > 0
    ? funnelData.map((f: any) => ({ stage: f.stage, count: f.count }))
    : [];

  const totalLeads = funnelStages[0]?.count || 0;
  const admissions = funnelStages.find(f => f.stage === 'Admissions')?.count || 0;
  const convRate = totalLeads > 0 ? `${Math.round((admissions / totalLeads) * 100)}%` : '—';

  const monthlyData = leadStats?.monthlyLeads?.length > 0
    ? leadStats.monthlyLeads.map((m: any) => ({ month: m.month, value: m.count }))
    : [];

  const rawSources: { leadSource: string; _count: { id: number } }[] = leadStats?.leadsBySource || [];
  const sources: SourcePoint[] = rawSources.map(s => ({ name: s.leadSource || 'Unknown', value: s._count.id }));
  const totalSourceCount = sources.reduce((a, b) => a + b.value, 0);
  const topSources: TopSource[] = [...sources]
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
    .map(s => ({ source: s.name, count: s.value, pct: totalSourceCount > 0 ? Math.round((s.value / totalSourceCount) * 100) : 0 }));

  const kpis = [
    { label: cfg.totalLeadsLabel, value: totalLeads.toLocaleString(), change: '+14%', up: true, icon: Users },
    { label: cfg.conversionLabel, value: convRate, change: '+3.2%', up: true, icon: Target },
    { label: 'Leads Today', value: (leadStats?.leadsToday ?? 0).toLocaleString(), change: '+8%', up: true, icon: TrendingUp },
    { label: 'Avg. Response Time', value: '4.2h', change: '-0.8h', up: true, icon: Clock },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.funnelTitle} subtitle={cfg.funnelSubtitle} />
          {funnelStages.length > 0 ? (
            <div className="space-y-4">
              {funnelStages.map((item, idx) => {
                const pct = funnelStages[0].count > 0 ? Math.round((item.count / funnelStages[0].count) * 100) : 0;
                const alphas = [1, 0.8, 0.6, 0.45, 0.3];
                const stageName = STAGE_LABEL_MAP[sector]?.[item.stage] || item.stage;
                return (
                  <div key={item.stage}>
                    <div className="flex justify-between items-center mb-1.5 text-[12px]">
                      <span className="font-semibold text-[#444]">{stageName}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[#999]">{pct}%</span>
                        <span className="font-bold text-[#1A1A1A] w-14 text-right">{item.count.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full bg-[#F5F1EB] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: C.accent, opacity: alphas[idx] ?? 0.3 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <EmptyState message="No funnel data yet" />}
        </Card>
        <Card>
          <SectionTitle title={cfg.monthlyLabel} subtitle={cfg.monthlySubtitle} />
          {monthlyData.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="lgGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.chart1} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={C.chart1} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <Tooltip {...tooltipStyle} />
                  <Area type="monotone" dataKey="value" name="Volume" stroke={C.chart1} fill="url(#lgGrad)" strokeWidth={2.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No monthly trend data yet" />}
        </Card>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.sourceTitle} subtitle="Where your leads come from" />
          {sources.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sources} layout="vertical" barSize={16}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" horizontal={false} />
                  <XAxis type="number" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis dataKey="name" type="category" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" width={100} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="value" name="Count" fill={C.chart1} radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No source data yet" />}
        </Card>
        <Card>
          <SectionTitle title={cfg.channelRankTitle} subtitle="Ranked by volume" />
          {topSources.length > 0 ? (
            <div className="space-y-3">
              {topSources.map((s, i) => (
                <div key={s.source} className="flex items-center gap-3 p-3 rounded-[10px]"
                  style={{ background: i === 0 ? C.light : '#F9F7F4' }}>
                  <span className="text-xs font-bold w-5" style={{ color: i === 0 ? C.accent : '#AAA' }}>#{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-[13px] font-semibold text-[#1A1A1A]">{s.source}</p>
                    <div className="h-1.5 bg-[#E8E3DC] rounded-full mt-1.5 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${s.pct}%`, background: C.accent }} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-bold text-[#1A1A1A]">{s.count}</p>
                    <p className="text-[10px] text-[#AAA]">{s.pct}%</p>
                  </div>
                </div>
              ))}
            </div>
          ) : <EmptyState message="No source ranking available" />}
        </Card>
      </div>
    </div>
  );
}

// ─── Finance Tab ──────────────────────────────────────────────────────────────
function FinanceReport({ cfg, financeData, loading }: { cfg: Cfg; financeData: any; loading: boolean }) {
  const C = TAB_COLORS.finance;

  if (loading) return <TabSkeleton />;

  const revenueByMonth: { month: string; revenue: number; collected: number }[] =
    financeData?.revenueByMonth?.map((r: any) => ({
      month: r.month,
      revenue: Number(r.revenue) || 0,
      collected: Number(r.collected) || 0,
    })) ?? [];

  const totCollected = financeData?.kpis ? financeData.kpis.totalCollected : 0;
  const totRevenue = financeData?.kpis ? financeData.kpis.totalRevenue : 0;
  const totPending = financeData?.kpis ? financeData.kpis.totalPending : 0;
  const totOverdue = financeData?.kpis ? financeData.kpis.totalOverdue : 0;

  const feesByStatus: { status: string; _count: { id: number }; _sum: { amount: number } }[] =
    financeData?.feesByStatus ?? [];
  const paymentMix: PieMixItem[] = feesByStatus.map(f => ({
    name: f.status,
    value: Number(f._sum?.amount) || 0,
  }));

  const kpis = [
    { label: cfg.revenueLabel,   value: fmtRupee(totRevenue),     change: '+18%', up: true,  icon: DollarSign },
    { label: cfg.collectedLabel, value: fmtRupee(totCollected),   change: '+12%', up: true,  icon: CheckCircle },
    { label: cfg.pendingLabel,   value: fmtRupee(totPending),     change: '-5%',  up: false, icon: Clock },
    { label: cfg.overdueLabel,   value: fmtRupee(totOverdue),     change: '-2%',  up: true,  icon: AlertCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.revenueTrendTitle} subtitle={cfg.revenueTrendSubtitle} />
          {revenueByMonth.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueByMonth} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" tickFormatter={fmtRupee} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => fmtRupee(Number(v))} />
                  <Bar dataKey="revenue"   name="Billed"    fill={C.chart2} radius={[4,4,0,0]} barSize={12} />
                  <Bar dataKey="collected" name="Collected" fill={C.chart1} radius={[4,4,0,0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No revenue data yet" />}
          <div className="flex gap-5 mt-3">
            <Legend2 color={C.chart2} label="Billed Revenue" />
            <Legend2 color={C.chart1} label="Collected Fees" />
          </div>
        </Card>
        <Card>
          <SectionTitle title={cfg.paymentMixTitle} subtitle={cfg.paymentMixSubtitle} />
          {paymentMix.length > 0 ? (
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartPie>
                  <Pie data={paymentMix} cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={3} dataKey="value">
                    {paymentMix.map((_, i) => <Cell key={i} fill={PIE_COLORS_FINANCE[i % PIE_COLORS_FINANCE.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E8E3DC', borderRadius: 10, fontSize: 12 }} formatter={(v: any) => fmtRupee(Number(v))} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </RechartPie>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No fee status data yet" />}
        </Card>
      </div>
      <Card>
        <SectionTitle title={cfg.txnTableTitle} subtitle={cfg.txnTableSubtitle} />
        {revenueByMonth.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-[11px] text-[#999] uppercase tracking-wide border-b border-black/5">
                  <th className="pb-3 text-left font-semibold">Month</th>
                  <th className="pb-3 text-right font-semibold">Billed</th>
                  <th className="pb-3 text-right font-semibold">Collected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/4">
                {[...revenueByMonth].reverse().slice(0, 6).map((r, i) => (
                  <tr key={i} className="hover:bg-[#F9F7F4] transition-colors">
                    <td className="py-3 font-semibold text-[#1A1A1A]">{r.month}</td>
                    <td className="py-3 text-right font-semibold text-[#1A1A1A]">{fmtRupee(r.revenue)}</td>
                    <td className="py-3 text-right font-bold text-[#1A1A1A]">{fmtRupee(r.collected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState message="No transaction data yet" />}
      </Card>
    </div>
  );
}

// ─── Sales Tab ────────────────────────────────────────────────────────────────
function SalesReport({ cfg, salesData, nurturingColumns, loading }: { cfg: Cfg; salesData: any; nurturingColumns: any[]; loading: boolean }) {
  const C = TAB_COLORS.sales;
  const rankColors = [C.accent, '#9F6EF5', '#B89EF8', '#DDD8F8', '#EEF0F8'];

  if (loading) return <TabSkeleton />;

  const getStageLabel = (stageKey: string) => {
    const col = nurturingColumns.find(c => c.stage === stageKey);
    return col ? col.label : stageKey;
  };

  if (loading) return <TabSkeleton />;

  const kpis = salesData?.kpis;
  const salesByMonth: { month: string; revenue: number }[] = salesData?.salesByMonth ?? [];
  const pipelineStages: PipelineStage[] = salesData?.pipelineStages ?? [];
  const agents: AgentItem[] = salesData?.agentLeaderboard ?? [];

  const kpiCards = [
    { label: cfg.salesKpi1Label, value: kpis ? fmtRupee(kpis.totalCollections) : '—', change: '+24%', up: true, icon: TrendingUp },
    { label: cfg.salesKpi2Label, value: kpis ? kpis.totalAdmissions.toLocaleString() : '—', change: '+16%', up: true, icon: Star },
    { label: cfg.salesKpi3Label, value: kpis ? fmtRupee(kpis.avgFeeValue) : '—', change: '+7%', up: true, icon: Activity },
    { label: cfg.salesKpi4Label, value: kpis ? fmtRupee(kpis.pipelineValue) : '—', change: '+11%', up: true, icon: BarChart3 },
  ];

  const maxCount = Math.max(...pipelineStages.map(s => s.count), 1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.salesVsTargetTitle} subtitle={cfg.salesVsTargetSubtitle} />
          {salesByMonth.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesByMonth} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" tickFormatter={fmtRupee} />
                  <Tooltip {...tooltipStyle} formatter={(v: any) => fmtRupee(Number(v))} />
                  <Bar dataKey="revenue" name="Revenue" fill={C.chart1} radius={[4,4,0,0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No sales data yet" />}
        </Card>
        <Card>
          <SectionTitle title={cfg.pipelineTitle} subtitle="Stage-wise count and value" />
          {pipelineStages.length > 0 ? (
            <div className="space-y-3 mt-1">
              {pipelineStages.map((s) => {
                const pct = Math.round((s.count / maxCount) * 100);
                return (
                  <div key={s.stage}>
                    <div className="flex justify-between text-[12px] mb-1.5">
                       <span className="font-semibold text-[#1A1A1A]">{getStageLabel(s.stage)}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[#999]">{s.count} {cfg.dealLabel}</span>
                        <span className="font-bold" style={{ color: C.accent }}>{fmtRupee(s.value)}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-[#F5F1EB] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${C.chart1}, ${C.chart2})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <EmptyState message="No pipeline data yet" />}
        </Card>
      </div>
      <Card>
        <SectionTitle title={cfg.leaderboardTitle} subtitle={cfg.leaderboardSubtitle} />
        {agents.length > 0 ? (
          <div className="space-y-3">
            {agents.map((a, i) => (
              <div key={a.name} className="flex items-center gap-4 p-4 rounded-[12px] hover:bg-[#F5F3FF] transition-colors"
                style={{ background: i === 0 ? C.light : '#F9F7F4' }}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 text-white"
                  style={{ background: rankColors[i] ?? '#CCC' }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#1A1A1A]">{a.name}</p>
                  <p className="text-[11px] text-[#999]">{a.closed} {cfg.dealLabel} closed</p>
                </div>
                <div className="text-right">
                  <p className="text-[13px] font-bold" style={{ color: C.accent }}>{fmtRupee(a.revenue)}</p>
                  <p className="text-[10px] text-[#BBB]">revenue</p>
                </div>
              </div>
            ))}
          </div>
        ) : <EmptyState message="No agent performance data yet" />}
      </Card>
    </div>
  );
}

// ─── Communication Tab ────────────────────────────────────────────────────────
function CommunicationReport({ commData, loading }: { commData: any; loading: boolean }) {
  const C = TAB_COLORS.communication;

  if (loading) return <TabSkeleton />;

  const kpis = commData?.kpis;
  const byDay: { day: string; messages: number; calls: number }[] = commData?.byDay ?? [];
  const byChannel: { channel: string; sent: number }[] = commData?.byChannel ?? [];
  const recentLogs: any[] = commData?.recentLogs ?? [];

  const commIcon: Record<string, React.ReactNode> = {
    email:    <Mail size={13} style={{ color: C.accent }} />,
    call:     <Phone size={13} style={{ color: C.accent }} />,
    whatsapp: <MessageSquare size={13} style={{ color: C.accent }} />,
    sms:      <Bell size={13} style={{ color: C.accent }} />,
  };
  const statusBadge = (s: string) => {
    const lower = s?.toLowerCase();
    if (lower === 'opened' || lower === 'read') return 'bg-indigo-50 text-indigo-700';
    if (lower === 'completed' || lower === 'sent' || lower === 'delivered' || lower === 'success') return 'bg-emerald-50 text-emerald-700';
    if (lower === 'failed' || lower === 'error') return 'bg-red-50 text-red-600';
    return 'bg-[#F5F1EB] text-[#888]';
  };

  const totalSent = byChannel.reduce((a, b) => a + b.sent, 0);

  const kpiCards = [
    { label: 'Messages Sent',  value: kpis ? kpis.totalSent.toLocaleString() : '—',    change: '+22%', up: true, icon: MessageSquare },
    { label: 'Calls Logged',   value: kpis ? kpis.callsLogged.toLocaleString() : '—',  change: '+11%', up: true, icon: Phone },
    { label: 'Email',          value: byChannel.find(c => c.channel === 'EMAIL')?.sent?.toLocaleString() ?? '0', change: '+8%', up: true, icon: Mail },
    { label: 'WhatsApp',       value: byChannel.find(c => c.channel === 'WHATSAPP')?.sent?.toLocaleString() ?? '0', change: '+18%', up: true, icon: Zap },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title="Daily Communication Activity" subtitle="Messages & calls — last 7 days" />
          {byDay.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byDay} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="day" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="messages" name="Messages" fill={C.chart1} radius={[4,4,0,0]} barSize={12} />
                  <Bar dataKey="calls"    name="Calls"    fill={C.chart2} radius={[4,4,0,0]} barSize={12} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No activity in last 7 days" />}
          <div className="flex gap-5 mt-3">
            <Legend2 color={C.chart1} label="Messages" />
            <Legend2 color={C.chart2} label="Calls" />
          </div>
        </Card>
        <Card>
          <SectionTitle title="Channel Breakdown" subtitle="Messages sent per channel" />
          {byChannel.length > 0 ? (
            <div className="space-y-5 mt-2">
              {byChannel.map((c) => {
                const rate = totalSent > 0 ? Math.round((c.sent / totalSent) * 100) : 0;
                return (
                  <div key={c.channel}>
                    <div className="flex justify-between text-[12px] mb-1.5">
                      <span className="font-semibold text-[#1A1A1A]">{c.channel}</span>
                      <span className="text-[#888]">{c.sent.toLocaleString()}&nbsp;—&nbsp;
                        <strong style={{ color: C.accent }}>{rate}%</strong>
                      </span>
                    </div>
                    <div className="h-2.5 bg-[#F5F1EB] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${rate}%`, background: `linear-gradient(90deg, ${C.chart1}, ${C.chart2})` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <EmptyState message="No channel data yet" />}
        </Card>
      </div>
      <Card>
        <SectionTitle title="Recent Communication Log" subtitle="Latest interactions across all channels" />
        {recentLogs.length > 0 ? (
          <div className="space-y-2">
            {recentLogs.slice(0, 10).map((log, i) => (
              <div key={i} className="flex items-center gap-4 p-3.5 rounded-[10px] bg-[#F9F7F4] hover:bg-[#F5F1EB] transition-colors">
                <div className="w-8 h-8 rounded-[8px] flex items-center justify-center" style={{ background: C.light }}>
                  {commIcon[log.type] ?? <MessageSquare size={13} style={{ color: C.accent }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-[#1A1A1A]">{log.name}</p>
                  <p className="text-[11px] text-[#999] truncate">{log.message}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge(log.status)}`}>{log.status}</span>
                  <p className="text-[10px] text-[#BBB] mt-1">{log.time}</p>
                </div>
              </div>
            ))}
          </div>
        ) : <EmptyState message="No communication logs yet" />}
      </Card>
    </div>
  );
}

// ─── Notifications Tab ────────────────────────────────────────────────────────
function NotificationsReport({ notifData, loading }: { notifData: any; loading: boolean }) {
  const C = TAB_COLORS.notifications;

  if (loading) return <TabSkeleton />;

  const kpis = notifData?.kpis;
  const byDay: { day: string; sent: number; delivered: number }[] = notifData?.byDay ?? [];
  const byChannel: { name: string; value: number }[] = notifData?.byChannel ?? [];
  const recentBroadcasts: any[] = notifData?.recentBroadcasts ?? [];

  const kpiCards = [
    { label: 'Sent',      value: kpis ? kpis.totalSent.toLocaleString() : '—',      change: '+30%', up: true,  icon: Bell },
    { label: 'Delivered', value: kpis ? kpis.totalDelivered.toLocaleString() : '—', change: '+29%', up: true,  icon: CheckCircle },
    { label: 'Pending',   value: kpis ? kpis.totalPending.toLocaleString() : '—',   change: '',     up: true,  icon: Eye },
    { label: 'Failed',    value: kpis ? kpis.totalFailed.toLocaleString() : '—',    change: '-8%',  up: true,  icon: AlertCircle },
  ];

  const statusColor = (s: string) => {
    if (s === 'SENT')    return 'bg-emerald-50 text-emerald-700';
    if (s === 'FAILED')  return 'bg-red-50 text-red-600';
    if (s === 'PENDING') return 'bg-amber-50 text-amber-700';
    return 'bg-[#F5F1EB] text-[#888]';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title="Weekly Deliverability" subtitle="Scheduled → Delivered — last 7 days" />
          {byDay.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={byDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                  <XAxis dataKey="day" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                  <Tooltip {...tooltipStyle} />
                  <Line type="monotone" dataKey="sent"      name="Sent"      stroke="#E8D5B0" strokeWidth={2}   dot={false} />
                  <Line type="monotone" dataKey="delivered" name="Delivered" stroke={C.chart1} strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No activity in last 7 days" />}
          <div className="flex gap-5 mt-3">
            <Legend2 color="#E8D5B0" label="Scheduled" />
            <Legend2 color={C.chart1} label="Delivered" />
          </div>
        </Card>
        <Card>
          <SectionTitle title="Notification Channel Mix" subtitle="Volume by channel" />
          {byChannel.length > 0 ? (
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <RechartPie>
                  <Pie data={byChannel} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value">
                    {byChannel.map((_, i) => <Cell key={i} fill={PIE_COLORS_NOTIF[i % PIE_COLORS_NOTIF.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E8E3DC', borderRadius: 10, fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                </RechartPie>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState message="No channel data yet" />}
        </Card>
      </div>
      <Card>
        <SectionTitle title="Recent Broadcasts" subtitle="Last sent scheduled notifications" />
        {recentBroadcasts.length > 0 ? (
          <div className="space-y-3">
            {recentBroadcasts.slice(0, 10).map((n, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-[#F9F7F4] rounded-[12px] hover:bg-[#FFFBEB] transition-colors">
                <div className="w-9 h-9 rounded-[9px] flex items-center justify-center flex-shrink-0" style={{ background: C.light }}>
                  <Bell size={15} style={{ color: C.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-[#1A1A1A] truncate">{n.title}</p>
                  <p className="text-[11px] text-[#999]">{n.channel} · {n.trigger}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColor(n.status)}`}>{n.status}</span>
                  <p className="text-[10px] text-[#BBB] mt-1">{n.sentAt ?? 'Pending'}</p>
                </div>
              </div>
            ))}
          </div>
        ) : <EmptyState message="No notifications sent yet" />}
      </Card>
    </div>
  );
}

// ─── Campaign Report (stays mock) ─────────────────────────────────────────────
function CampaignReport({ cfg }: { cfg: Cfg }) {
  const C = TAB_COLORS.campaign;
  const channelBadge: Record<string, string> = {
    WhatsApp: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    Email:    'bg-blue-50 text-blue-700 border-blue-100',
    SMS:      'bg-amber-50 text-amber-700 border-amber-100',
  };
  const statusBadge: Record<string, string> = {
    COMPLETED:   'bg-emerald-50 text-emerald-700',
    IN_PROGRESS: 'bg-blue-50 text-blue-700',
    SCHEDULED:   'bg-violet-50 text-violet-700',
    DRAFT:       'bg-[#F5F1EB] text-[#888]',
  };
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cfg.campaignKpis.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.campaignMonthlyTitle} subtitle="Leads attributed to campaigns" />
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cfg.campaignMonthlyData}>
                <defs>
                  <linearGradient id="campGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={C.chart1} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={C.chart1} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                <YAxis fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="leads" name="Leads" stroke={C.chart1} fill="url(#campGrad)" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <SectionTitle title="Campaign Channel Mix" subtitle="Distribution by channel type" />
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RechartPie>
                <Pie data={cfg.campaignChannelMix} cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={3} dataKey="value">
                  {cfg.campaignChannelMix.map((_, i) => <Cell key={i} fill={PIE_COLORS_CAMPAIGN[i % PIE_COLORS_CAMPAIGN.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E8E3DC', borderRadius: 10, fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </RechartPie>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Card>
        <SectionTitle title="Campaign Performance" subtitle="Results across all recent campaigns" />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] text-[#999] uppercase tracking-wide border-b border-black/5">
                {['Campaign Name', 'Channel', 'Status', 'Sent', 'Delivered', 'Opened', 'Converted', 'Open Rate'].map(h => (
                  <th key={h} className="pb-3 text-left font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/4">
              {cfg.campaignRows.map((row, i) => {
                const openRate = row.sent > 0 ? Math.round((row.opened / row.sent) * 100) : 0;
                return (
                  <tr key={i} className="hover:bg-[#F9F7F4] transition-colors">
                    <td className="py-3 font-semibold text-[#1A1A1A]">{row.name}</td>
                    <td className="py-3"><span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${channelBadge[row.channel] ?? channelBadge.Email}`}>{row.channel}</span></td>
                    <td className="py-3"><span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${statusBadge[row.status] ?? statusBadge.DRAFT}`}>{row.status.replace('_',' ')}</span></td>
                    <td className="py-3 text-[#555]">{row.sent.toLocaleString()}</td>
                    <td className="py-3 text-[#555]">{row.delivered.toLocaleString()}</td>
                    <td className="py-3 text-[#555]">{row.opened.toLocaleString()}</td>
                    <td className="py-3 font-bold text-emerald-700">{row.converted.toLocaleString()}</td>
                    <td className="py-3">
                      {row.sent > 0 ? (
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 bg-[#F5F1EB] rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${openRate}%`, background: C.accent }} />
                          </div>
                          <span className="text-[12px] font-bold" style={{ color: C.accent }}>{openRate}%</span>
                        </div>
                      ) : <span className="text-[#BBB] text-[11px]">Pending</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Marketing Report (stays mock) ────────────────────────────────────────────
function MarketingReport({ cfg }: { cfg: Cfg }) {
  const C = TAB_COLORS.marketing;
  const cplLabel = cfg.marketingKpis.find(k => k.label.startsWith('Cost'))?.label ?? 'Cost Per Lead';
  const leadLabel = cplLabel.replace('Cost Per ', '') + 's';
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cfg.marketingKpis.map((k) => <KpiCard key={k.label} {...k} accent={C.accent} light={C.light} />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <SectionTitle title={cfg.marketingSpendVsLeadsTitle} subtitle="Budget efficiency over time" />
          <div className="h-[230px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cfg.marketingMonthlySpendLeads} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE8" vertical={false} />
                <XAxis dataKey="month" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                <YAxis yAxisId="left"  fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" tickFormatter={fmtRupee} />
                <YAxis yAxisId="right" orientation="right" fontSize={10} tickLine={false} axisLine={false} stroke="#BBB" />
                <Tooltip {...tooltipStyle} />
                <Bar yAxisId="left"  dataKey="spend" name="Spend"      fill={C.chart2} radius={[4,4,0,0]} barSize={12} />
                <Bar yAxisId="right" dataKey="leads" name={leadLabel}  fill={C.chart1} radius={[4,4,0,0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-5 mt-3">
            <Legend2 color={C.chart1} label={leadLabel} />
            <Legend2 color={C.chart2} label="Ad Spend" />
          </div>
        </Card>
        <Card>
          <SectionTitle title={cfg.marketingSourceMixTitle} subtitle={`${leadLabel} by acquisition source`} />
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RechartPie>
                <Pie data={cfg.marketingChannelROI.map(c => ({ name: c.channel, value: c.leads }))} cx="50%" cy="50%" outerRadius={85} paddingAngle={3} dataKey="value">
                  {cfg.marketingChannelROI.map((_, i) => <Cell key={i} fill={PIE_COLORS_MARKETING[i % PIE_COLORS_MARKETING.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #E8E3DC', borderRadius: 10, fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </RechartPie>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Card>
        <SectionTitle title={cfg.marketingRoiTitle} subtitle="Cost efficiency across every acquisition channel" />
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[11px] text-[#999] uppercase tracking-wide border-b border-black/5">
                {['Channel', 'Ad Spend', leadLabel, 'Cost Per Lead', 'ROI Score'].map(h => (
                  <th key={h} className="pb-3 text-left font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/4">
              {cfg.marketingChannelROI.map((row, i) => (
                <tr key={i} className="hover:bg-[#F9F7F4] transition-colors">
                  <td className="py-3 font-bold text-[#1A1A1A]">{row.channel}</td>
                  <td className="py-3 text-[#555]">₹{row.spend.toLocaleString()}</td>
                  <td className="py-3 font-semibold text-[#1A1A1A]">{row.leads}</td>
                  <td className="py-3 text-[#555]">₹{row.cpl}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-20 bg-[#F5F1EB] rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.min(row.roi * 10, 100)}%`, background: C.accent }} />
                      </div>
                      <span className="text-[12px] font-bold" style={{ color: C.accent }}>{row.roi}x</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
type TabId = 'leads' | 'communication' | 'finance' | 'notifications' | 'sales' | 'campaign' | 'marketing';

export default function ReportsPage() {
  const { user } = useAuthStore();
  const {
    funnelData, leadStats, financeData, salesData, commData, notifData,
    loadingFunnel, loadingLeadStats, loadingFinance, loadingSales, loadingComm, loadingNotif,
    fetchFunnel, fetchPrograms, fetchFinance, fetchLeadStats, fetchCounselors,
    fetchAgentPerformance, fetchSales, fetchCommunication, fetchNotifications,
    dateRange, setDateRange,
  } = useReportStore();

  const { nurturingColumns, fetchStagesAndColumns } = useLeadStore();

  const sector = user?.sector ?? 'GENERIC';
  const cfg: Cfg = (SECTOR_CONFIG as Record<string, SectorCfg>)[sector] ?? SECTOR_CONFIG.GENERIC;

  const [activeTab, setActiveTab] = useState<TabId>('leads');
  const [exporting, setExporting] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    fetchFunnel();
    fetchLeadStats();
    fetchFinance();
    fetchPrograms();
    fetchCounselors();
    fetchAgentPerformance();
    fetchSales();
    fetchCommunication();
    fetchNotifications();
    if (nurturingColumns.length === 0) {
      fetchStagesAndColumns();
    }
  }, [dateRange, fetchFunnel, fetchLeadStats, fetchFinance, fetchPrograms, fetchCounselors,
      fetchAgentPerformance, fetchSales, fetchCommunication, fetchNotifications,
      nurturingColumns.length, fetchStagesAndColumns]);

  const TABS: { id: TabId; label: string; icon: any }[] = [
    { id: 'leads',         label: cfg.leadsTab,     icon: Users },
    { id: 'communication', label: 'Communication',  icon: MessageSquare },
    { id: 'sales',         label: cfg.salesTab,     icon: TrendingUp },
    { id: 'finance',       label: cfg.financeTab,   icon: DollarSign },
    { id: 'notifications', label: 'Notifications',  icon: Bell },
    { id: 'campaign',      label: 'Campaigns',      icon: Radio },
    { id: 'marketing',     label: 'Marketing',      icon: Globe },
  ];

  const handleExportPdf = useCallback(async () => {
    if (!contentRef.current || exporting) return;
    setExporting(true);
    try {
      const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
        import('html2canvas'), import('jspdf'),
      ]);
      const canvas = await html2canvas(contentRef.current, {
        scale: 2, useCORS: true, backgroundColor: '#F5F1EB', logging: false,
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const imgW = pw - 20;
      const imgH = (imgW / canvas.width) * canvas.height;
      let y = 10, rem = imgH;
      pdf.addImage(imgData, 'PNG', 10, y, imgW, imgH);
      rem -= ph - y - 10;
      while (rem > 0) {
        pdf.addPage();
        y = -(imgH - rem) - 10;
        pdf.addImage(imgData, 'PNG', 10, y, imgW, imgH);
        rem -= ph - 20;
      }
      const tabLabel = TABS.find((t) => t.id === activeTab)?.label ?? activeTab;
      pdf.save(`compass-report-${tabLabel.toLowerCase().replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('[PDF Export]', err);
    } finally {
      setExporting(false);
    }
  }, [activeTab, exporting, TABS]);

  return (
    <MainLayout>
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-[12px] bg-[#1A1A1A] flex items-center justify-center flex-shrink-0">
            <cfg.pageIcon size={20} color="#F5F1EB" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A] tracking-tight">{cfg.pageTitle}</h1>
            <p className="text-sm text-[#999] mt-0.5">{cfg.pageSubtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-[#F5F1EB] border border-black/8 rounded-[8px] px-3 py-1.5">
            <span className="text-[11px] font-bold text-[#666] uppercase tracking-wider">From:</span>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="bg-transparent text-[12px] font-semibold text-[#1A1A1A] outline-none border-none cursor-pointer"
            />
            <span className="text-[11px] font-bold text-[#666] uppercase tracking-wider">To:</span>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="bg-transparent text-[12px] font-semibold text-[#1A1A1A] outline-none border-none cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Data
          </div>
          <button onClick={handleExportPdf} disabled={exporting}
            className="flex items-center gap-2 text-[13px] font-semibold px-4 py-2 rounded-[8px] bg-[#1A1A1A] text-white border border-[#1A1A1A] hover:bg-[#333] transition-colors duration-200 disabled:opacity-60">
            {exporting ? <><Loader2 size={13} className="animate-spin" /> Exporting…</> : <><Download size={13} /> Export PDF</>}
          </button>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div className="flex gap-1 bg-[#F5F1EB] p-1 rounded-[12px] mb-8 overflow-x-auto">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[13px] font-semibold whitespace-nowrap transition-all duration-200 flex-shrink-0 border ${
                active ? 'bg-white text-[#1A1A1A] border-black/8 shadow-sm' : 'text-[#999] border-transparent hover:text-[#555] hover:bg-white/60'
              }`}>
              <tab.icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ── Tab Content ── */}
      <div ref={contentRef}>
        {activeTab === 'leads'         && <LeadGenReport      cfg={cfg} sector={sector} funnelData={funnelData} leadStats={leadStats} loading={loadingFunnel || loadingLeadStats} />}
        {activeTab === 'communication' && <CommunicationReport commData={commData} loading={loadingComm} />}
        {activeTab === 'finance'       && <FinanceReport       cfg={cfg} financeData={financeData} loading={loadingFinance} />}
        {activeTab === 'notifications' && <NotificationsReport notifData={notifData} loading={loadingNotif} />}
        {activeTab === 'sales'         && <SalesReport         cfg={cfg} salesData={salesData} nurturingColumns={nurturingColumns} loading={loadingSales} />}
        {activeTab === 'campaign'      && <CampaignReport      cfg={cfg} />}
        {activeTab === 'marketing'     && <MarketingReport     cfg={cfg} />}
      </div>
    </MainLayout>
  );
}
