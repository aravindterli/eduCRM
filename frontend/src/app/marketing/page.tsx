'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Megaphone, Plus, Search, Calendar, MessageSquare, Check, X, BarChart3,
  Users, Send, Loader2, Mail, Phone, TrendingUp, DollarSign, Zap,
  Globe, Tag, Clock, Pause, Edit3, ChevronRight, Target,
  Layers, FileText, Eye, AlertCircle, Facebook, Instagram, Linkedin,
  CheckCircle, XCircle, Trash2, ArrowRight, WifiOff, BarChart2, MousePointer
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import AudienceBuilder from '@/components/marketing/AudienceBuilder';
import API from '@/services/api';

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteConfirmModal({
  campaignName,
  onConfirm,
  onCancel,
  loading
}: {
  campaignName: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"
        onClick={onCancel}
      />
      {/* Dialog */}
      <div className="relative bg-white rounded-[20px] shadow-2xl border border-black/6 w-full max-w-md mx-4 p-7 flex flex-col gap-5 animate-[fadeIn_0.15s_ease]">
        {/* Icon */}
        <div className="w-12 h-12 rounded-[14px] bg-red-50 flex items-center justify-center mx-auto">
          <Trash2 size={22} className="text-red-500" />
        </div>
        <div className="text-center space-y-1.5">
          <h3 className="text-[16px] font-bold text-[#1A1A1A]">Delete Campaign?</h3>
          <p className="text-[13px] text-[#666] leading-relaxed">
            <span className="font-semibold text-[#1A1A1A]">&ldquo;{campaignName}&rdquo;</span> will be
            permanently removed and cannot be recovered.
          </p>
        </div>
        <div className="flex gap-3 mt-1">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-[10px] border border-black/10 text-[13px] font-bold text-[#555] hover:bg-[#F9F7F4] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-[10px] bg-red-600 hover:bg-red-700 text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Campaign Type Metadata ───────────────────────────────────────────────────
const CAMPAIGN_TYPES = [
  { value: 'EMAIL', label: 'Email Campaign', icon: Mail },
  { value: 'SMS', label: 'SMS Campaign', icon: Phone },
  { value: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare },
  { value: 'SOCIAL_MEDIA', label: 'Social Media', icon: Globe },
  { value: 'EVENT', label: 'Event Campaign', icon: Calendar },
  { value: 'SURVEY', label: 'Survey Campaign', icon: FileText },
  { value: 'LEAD_GENERATION', label: 'Lead Generation', icon: Target },
  { value: 'AUTOMATION', label: 'Automation', icon: Zap },
] as const;

type CampaignTypeValue = typeof CAMPAIGN_TYPES[number]['value'];

const STATUSES = ['DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'PUBLISHED', 'FAILED', 'CANCELLED'];

// ─── Style Maps ────────────────────────────────────────────────────────────────
const statusStyle: Record<string, string> = {
  COMPLETED: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  PUBLISHED: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border border-blue-100',
  ACTIVE: 'bg-blue-50 text-blue-700 border border-blue-100',
  SCHEDULED: 'bg-violet-50 text-violet-700 border border-violet-100',
  PAUSED: 'bg-amber-50 text-amber-700 border border-amber-100',
  DRAFT: 'bg-gray-50 text-gray-600 border border-gray-200',
  FAILED: 'bg-red-50 text-red-600 border border-red-100',
  CANCELLED: 'bg-red-50 text-red-600 border border-red-100',
};

const priorityStyle: Record<string, string> = {
  CRITICAL: 'bg-red-50 text-red-700 border border-red-100',
  HIGH: 'bg-orange-50 text-orange-700 border border-orange-100',
  MEDIUM: 'bg-amber-50 text-amber-700 border border-amber-100',
  LOW: 'bg-gray-50 text-gray-600 border border-gray-100',
};

const channelStyle: Record<string, string> = {
  WHATSAPP: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  EMAIL: 'bg-blue-50 text-blue-700 border border-blue-100',
  SMS: 'bg-amber-50 text-amber-700 border border-amber-100',
  SOCIAL: 'bg-pink-50 text-pink-700 border border-pink-100',
};

const channelIcon: Record<string, React.ReactNode> = {
  WHATSAPP: <MessageSquare size={11} />,
  EMAIL: <Mail size={11} />,
  SMS: <Phone size={11} />,
  SOCIAL: <Globe size={11} />,
};

// ─── Subcomponents ─────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, icon: Icon, color }: { label: string; value: string | number; sub?: string; icon: any; color: string }) {
  return (
    <div className="bg-white border border-black/6 rounded-[16px] p-5 flex flex-col gap-3 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        {/* <div className="w-10 h-10 rounded-[10px] flex items-center justify-center" style={{ background: color + '18' }}>
          <Icon size={18} style={{ color }} />
        </div> */}
        {sub && <span className="text-[11px] font-semibold text-[#BBB]">{sub}</span>}
      </div>
      <div>
        <p className="text-[22px] font-bold text-[#1A1A1A] tracking-tight leading-none">{value}</p>
        <p className="text-xs text-[#888] mt-1 font-medium">{label}</p>
      </div>
    </div>
  );
}

function TypeBadge({ type }: { type: string }) {
  const found = CAMPAIGN_TYPES.find(t => t.value === type);
  if (!found) return <span className="text-[11px] text-[#999]">{type || '—'}</span>;
  const Icon = found.icon;
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#555] bg-[#F5F1EB] border border-black/6 px-2 py-0.5 rounded-full">
      <Icon size={10} /> {found.label}
    </span>
  );
}

type Tab = 'overview' | 'campaigns' | 'audience' | 'analytics';
type CampaignSubTab = 'direct' | 'social' | 'ads';

export default function MarketingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Tabs & Navigation State
  const initialTab = (searchParams.get('tab') as Tab) || 'overview';
  const [tab, setTab] = React.useState<Tab>(initialTab);
  const [subTab, setSubTab] = React.useState<CampaignSubTab>('direct');

  // Data State
  const [campaigns, setCampaigns] = React.useState<any[]>([]);
  const [adCampaigns, setAdCampaigns] = React.useState<any[]>([]);
  const [adsSummary, setAdsSummary] = React.useState<any>({});
  const [loading, setLoading] = React.useState(true);
  const [fetchError, setFetchError] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [executingId, setExecutingId] = React.useState<string | null>(null);
  const [pausingId, setPausingId] = React.useState<string | null>(null);
  // Delete modal state
  const [deleteTarget, setDeleteTarget] = React.useState<{ id: string; kind: string; name: string } | null>(null);

  // Filters State
  const [search, setSearch] = React.useState('');
  const [filterStatus, setFilterStatus] = React.useState('');

  // Audience builder settings
  const [programs, setPrograms] = React.useState<any[]>([]);
  const [users, setUsers] = React.useState<any[]>([]);
  const [audienceFilters, setAudienceFilters] = React.useState({
    city: '', stage: '', tag: '', leadSource: '', programId: '', assignedId: ''
  });

  const fetchCampaigns = async () => {
    setLoading(true);
    setFetchError(false);
    try {
      // Fetch all campaigns (returns both DIRECT and SOCIAL kinds) + Ad campaigns
      const [marketingRes, adsRes, adsSummaryRes] = await Promise.allSettled([
        API.get('/marketing'),
        API.get('/ads'),
        API.get('/ads/summary'),
      ]);
      if (marketingRes.status === 'fulfilled') setCampaigns(marketingRes.value.data || []);
      if (adsRes.status === 'fulfilled') setAdCampaigns(adsRes.value.data || []);
      if (adsSummaryRes.status === 'fulfilled') setAdsSummary(adsSummaryRes.value.data || {});
    } catch (err) {
      console.error('Error loading campaigns:', err);
      setFetchError(true);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [programsRes, usersRes] = await Promise.all([
        API.get('/programs'),
        API.get('/auth/users')
      ]);
      setPrograms(programsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  React.useEffect(() => {
    fetchCampaigns();
    fetchMetadata();
  }, []);

  // Sync tab updates from search queries
  React.useEffect(() => {
    const qTab = searchParams.get('tab') as Tab;
    if (qTab && qTab !== tab) {
      setTab(qTab);
    }
  }, [searchParams]);

  // Dynamic Dashboard Stats calculation
  const stats = React.useMemo(() => {
    const directTotal = campaigns.length;
    const adsTotal = adCampaigns.length;
    const total = directTotal + adsTotal;

    const activeDirect = campaigns.filter(c => ['IN_PROGRESS', 'ACTIVE', 'SCHEDULED'].includes(c.status)).length;
    const activeAds = adCampaigns.filter(c => c.status === 'ACTIVE').length;
    const active = activeDirect + activeAds;

    const completedDirect = campaigns.filter(c => ['COMPLETED', 'PUBLISHED'].includes(c.status)).length;
    const completedAds = adCampaigns.filter(c => c.status === 'COMPLETED').length;
    const completed = completedDirect + completedAds;

    const pausedDirect = campaigns.filter(c => c.status === 'PAUSED').length;
    const pausedAds = adCampaigns.filter(c => c.status === 'PAUSED').length;
    const paused = pausedDirect + pausedAds;

    const draftDirect = campaigns.filter(c => c.status === 'DRAFT').length;
    const draftAds = adCampaigns.filter(c => c.status === 'DRAFT').length;
    const draft = draftDirect + draftAds;

    // Sum target counts for reach metric
    const directReach = campaigns.reduce((acc, c) => acc + (c.targetCount || c.totalTargeted || 0), 0);
    const adsReach = adCampaigns.reduce((acc, c) => acc + (c.reach || 0), 0);
    const totalReach = directReach + adsReach;

    const directBudget = campaigns.reduce((acc, c) => acc + (c.budget ? Number(c.budget) : 0), 0);
    const adsBudget = adCampaigns.reduce((acc, c) => acc + (c.budgetAmount ? Number(c.budgetAmount) : 0), 0);
    const totalBudget = directBudget + adsBudget;

    // Channels breakdown
    const channelsMap: Record<string, number> = { EMAIL: 0, WHATSAPP: 0, SMS: 0, SOCIAL: 0, PAID_ADS: 0 };
    campaigns.forEach(c => {
      if (c.campaignKind === 'SOCIAL') {
        channelsMap.SOCIAL++;
      } else {
        const chan = c.channel || 'EMAIL';
        if (chan in channelsMap) {
          channelsMap[chan]++;
        } else if (c.channels?.length > 0) {
          c.channels.forEach((ch: string) => {
            if (ch in channelsMap) channelsMap[ch]++;
          });
        }
      }
    });
    channelsMap.PAID_ADS = adsTotal;

    return { total, active, completed, paused, draft, totalReach, totalBudget, channelsMap };
  }, [campaigns, adCampaigns]);

  // Campaign execution / pause / delete handlers
  const handleExecuteDirect = async (id: string) => {
    setExecutingId(id);
    try {
      await API.post(`/marketing/direct/${id}/execute`);
      router.push(`/marketing/campaigns/direct/${id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setExecutingId(null);
    }
  };

  const handlePauseDirect = async (id: string) => {
    setPausingId(id);
    try {
      await API.post(`/marketing/direct/${id}/pause`);
      fetchCampaigns();
    } catch (err) {
      console.error(err);
    } finally {
      setPausingId(null);
    }
  };

  const handlePublishSocial = async (id: string) => {
    setExecutingId(id);
    try {
      await API.post(`/marketing/social/${id}/publish`);
      router.push(`/marketing/campaigns/social/${id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setExecutingId(null);
    }
  };

  const handleDeleteCampaign = (id: string, kind: string, name: string) => {
    setDeleteTarget({ id, kind, name });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id, kind } = deleteTarget;
    setDeletingId(id);
    try {
      const endpoint = kind === 'SOCIAL'
        ? `/marketing/social/${id}`
        : kind === 'ADS'
          ? `/ads/${id}`
          : `/marketing/direct/${id}`;
      await API.delete(endpoint);
      fetchCampaigns();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingId(null);
      setDeleteTarget(null);
    }
  };

  // Lists splitting
  const directCampaigns = campaigns.filter(c => c.campaignKind === 'DIRECT' || !c.campaignKind);
  const socialCampaigns = campaigns.filter(c => c.campaignKind === 'SOCIAL');

  // Search & Filter rules
  const filterList = (list: any[]) => {
    return list.filter(c => {
      const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !filterStatus || c.status === filterStatus;
      return matchSearch && matchStatus;
    });
  };

  const filteredDirect = filterList(directCampaigns);
  const filteredSocial = filterList(socialCampaigns);

  // ─── TAB: OVERVIEW ─────────────────────────────────────────────────────────────
  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Fetch error banner */}
      {fetchError && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-[12px] px-4 py-3">
          <WifiOff size={16} className="text-red-500 shrink-0" />
          <p className="text-[13px] text-red-700 font-semibold flex-1">
            Failed to load campaigns. Check your connection or API server.
          </p>
          <button
            onClick={fetchCampaigns}
            className="text-[12px] font-bold text-red-600 hover:text-red-800 bg-red-100 hover:bg-red-200 px-3 py-1.5 rounded-[8px] transition-colors shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {campaigns.length === 0 && !loading && !fetchError ? (
        <div className="bg-white border border-black/6 rounded-[20px] py-20 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-16 h-16 rounded-[20px] bg-indigo-50 flex items-center justify-center">
            <Megaphone size={28} className="text-indigo-400" />
          </div>
          <div>
            <p className="text-[15px] font-bold text-[#1A1A1A]">No campaigns yet</p>
            <p className="text-[13px] text-[#888] mt-1">Create your first campaign to start tracking performance here.</p>
          </div>
          <button
            onClick={() => router.push('/marketing/campaigns/new')}
            className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] text-white text-[13px] font-bold px-5 py-2.5 rounded-[8px] transition-all mt-1"
          >
            <Plus size={14} /> New Campaign
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Campaigns" value={stats.total} icon={Megaphone} color="#6366F1" />
            <KpiCard label="Active & Scheduled" value={stats.active} icon={Clock} color="#0D9488" />
            <KpiCard label="Completed / Pushed" value={stats.completed} icon={Check} color="#059669" />
            <KpiCard label="Total Lead Reach" value={stats.totalReach.toLocaleString('en-IN')} icon={Users} color="#D97706" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Total Budget Allocated" value={stats.totalBudget ? `₹${stats.totalBudget.toLocaleString('en-IN')}` : '—'} icon={DollarSign} color="#7C3AED" />
            <KpiCard label="Paused Campaigns" value={stats.paused} icon={Pause} color="#F59E0B" />
            <KpiCard label="Draft Backlog" value={stats.draft} icon={Edit3} color="#94A3B8" />
            <KpiCard label="Meta/Social Posts" value={socialCampaigns.length} icon={Globe} color="#EC4899" />
          </div>
          {/* Paid Ads KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiCard label="Paid Ad Campaigns" value={adCampaigns.length} icon={BarChart2} color="#8B5CF6" />
            <KpiCard label="Active Ads" value={adsSummary.active || 0} icon={Target} color="#059669" />
            <KpiCard label="Total Ad Spend" value={adsSummary.totalSpend ? `₹${Number(adsSummary.totalSpend).toLocaleString('en-IN')}` : '₹0'} icon={DollarSign} color="#EA4335" />
            <KpiCard label="Ads Leads Generated" value={adsSummary.totalLeads || 0} icon={Users} color="#F59E0B" />
          </div>

          {/* Channel Breakdown Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white border border-black/6 rounded-[16px] p-5">
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-4">Channel Frequency</p>
              <div className="space-y-3.5">
                {Object.entries(stats.channelsMap).map(([ch, count]) => {
                  const total = stats.total || 1;
                  const pct = Math.min(Math.round((count / total) * 100), 100);
                  return (
                    <div key={ch}>
                      <div className="flex justify-between text-[12px] mb-1.5 font-bold">
                        <span className="flex items-center gap-1.5 text-[#555]">{channelIcon[ch]} {ch}</span>
                        <span className="text-[#1A1A1A]">{count} <span className="text-[#BBB] font-normal">({pct}%)</span></span>
                      </div>
                      <div className="h-2 bg-[#F5F1EB] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            background: ch === 'EMAIL' ? '#6366F1' : ch === 'WHATSAPP' ? '#10B981' : ch === 'SOCIAL' ? '#E1306C' : '#F59E0B'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent campaigns timeline */}
            <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
              <div className="px-5 py-4 border-b border-black/6 flex items-center justify-between">
                <p className="text-[12px] font-bold text-[#1A1A1A] uppercase tracking-wider">Recent Campaign Activity</p>
                <button onClick={() => setTab('campaigns')} className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 transition-colors">
                  View All <ChevronRight size={12} />
                </button>
              </div>
              <div className="divide-y divide-black/4">
                {campaigns.slice(0, 5).map(c => {
                  const isSocial = c.campaignKind === 'SOCIAL';
                  return (
                    <div key={c.id} className="flex items-center px-5 py-3 hover:bg-[#F9F7F4] transition-colors gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">{c.name}</p>
                        <div className="flex gap-2 items-center mt-1">
                          <span className="text-[9px] font-bold text-[#888] uppercase tracking-tight">
                            {isSocial ? 'Social Post' : 'Direct Message'}
                          </span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>
                        {c.status?.replace('_', ' ')}
                      </span>
                      <button
                        onClick={() => router.push(`/marketing/campaigns/${isSocial ? 'social' : 'direct'}/${c.id}`)}
                        className="text-[#BBB] hover:text-indigo-600 transition-colors shrink-0"
                      >
                        <BarChart3 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // ─── TAB: CAMPAIGNS (DIRECT & SOCIAL SEPARATION) ──────────────────────────────
  const CampaignsTab = () => (
    <div className="space-y-4">
      {/* Search and Filters toolbar */}
      <div className="bg-white border border-black/6 rounded-[16px] p-4 flex flex-col md:flex-row gap-3 items-center justify-between">

        {/* Toggle sub-tabs for Campaign separation */}
        <div className="flex gap-1 bg-[#F5F1EB] rounded-[10px] p-1 w-full md:w-auto border border-black/4">
          <button
            onClick={() => setSubTab('direct')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] text-[12px] font-bold transition-all ${subTab === 'direct' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'
              }`}
          >
            <Mail size={13} />
            Direct Campaigns
          </button>
          <button
            onClick={() => setSubTab('social')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] text-[12px] font-bold transition-all ${subTab === 'social' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'
              }`}
          >
            <Globe size={13} />
            Social Posts
          </button>
          <button
            onClick={() => setSubTab('ads')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-[8px] text-[12px] font-bold transition-all ${subTab === 'ads' ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'
              }`}
          >
            <BarChart2 size={13} />
            Paid Ads
            {adCampaigns.length > 0 && (
              <span className="ml-1 min-w-[16px] h-4 px-1 bg-violet-600 text-white text-[9px] font-black rounded-full flex items-center justify-center">
                {adCampaigns.length}
              </span>
            )}
          </button>
        </div>

        <div className="flex gap-3 w-full md:w-auto items-center flex-1 md:justify-end">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#BBB]" />
            <input
              type="text"
              placeholder="Search campaigns..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[13px] outline-none focus:border-black/20 transition-all placeholder:text-[#BBB]"
            />
          </div>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#555] outline-none"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      {/* Campaigns Listing Tables */}
      <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
        {loading ? (
          <div className="px-6 py-20 text-center text-[#BBB] text-[13px]">
            <Loader2 size={24} className="animate-spin mx-auto mb-2 text-indigo-600" />
            Loading campaigns list...
          </div>
        ) : subTab === 'direct' ? (
          /* DIRECT CAMPAIGNS LISTING TABLE */
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-[#F9F7F4] border-b border-black/6">
                  {['Campaign Details', 'Channels', 'Type', 'Audience', 'Progress (Sent/Total)', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-[10px] font-bold text-[#888] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/4">
                {filteredDirect.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center text-[#BBB]">
                      <Megaphone size={28} className="mx-auto mb-2 opacity-20" />
                      No direct campaigns found.
                    </td>
                  </tr>
                ) : (
                  filteredDirect.map(c => (
                    <tr key={c.id} className="hover:bg-[#F9F7F4] transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#1A1A1A] truncate max-w-[180px]">{c.name}</p>
                        <p className="text-[11px] text-[#888] truncate max-w-[180px] mt-0.5">{c.description || 'No description'}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1">
                          {c.channels?.map((ch: string) => (
                            <span key={ch} className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${channelStyle[ch] || 'bg-gray-100'}`}>
                              {channelIcon[ch]} {ch}
                            </span>
                          )) || (
                              <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full ${channelStyle[c.channel] || 'bg-gray-100'}`}>
                                {channelIcon[c.channel]} {c.channel}
                              </span>
                            )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-[11px] font-bold text-[#555] uppercase bg-gray-50 border border-black/4 px-2 py-0.5 rounded-md">
                          {c.type}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#555] font-semibold">
                        {c.targetCount || c.totalTargeted || '—'} leads
                      </td>
                      <td className="px-5 py-3.5">
                        {c.status === 'DRAFT' ? (
                          <span className="text-[#BBB] text-[11px]">Not started</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-[#1A1A1A] text-[12px]">
                              {c.sentCount} / {c.targetCount || c.totalTargeted || 1}
                            </span>
                            <span className="text-[10px] text-[#888]">
                              ({Math.min(Math.round(((c.sentCount) / (c.targetCount || c.totalTargeted || 1)) * 100), 100)}%)
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>
                          {c.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {c.status === 'DRAFT' && (
                            <button
                              onClick={() => handleExecuteDirect(c.id)}
                              disabled={executingId === c.id}
                              className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-[6px] transition-colors disabled:opacity-50"
                            >
                              {executingId === c.id ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
                              Run
                            </button>
                          )}
                          {c.status === 'IN_PROGRESS' && (
                            <button
                              onClick={() => handlePauseDirect(c.id)}
                              disabled={pausingId === c.id}
                              className="flex items-center gap-1 text-[11px] font-bold text-amber-600 hover:text-amber-800 bg-amber-50 px-2.5 py-1 rounded-[6px] transition-colors disabled:opacity-50"
                            >
                              {pausingId === c.id ? <Loader2 size={11} className="animate-spin" /> : <Pause size={11} />}
                              Pause
                            </button>
                          )}
                          {c.status !== 'DRAFT' && (
                            <button
                              onClick={() => router.push(`/marketing/campaigns/direct/${c.id}`)}
                              className="p-1 text-[#999] hover:text-indigo-600 hover:bg-indigo-50 rounded-[6px] transition-colors"
                              title="Monitor campaign metrics"
                            >
                              <BarChart3 size={15} />
                            </button>
                          )}
                          {c.status !== 'IN_PROGRESS' && (
                            <button
                              onClick={() => handleDeleteCampaign(c.id, 'DIRECT', c.name)}
                              disabled={deletingId === c.id}
                              className="p-1 text-[#BBB] hover:text-red-600 hover:bg-red-50 rounded-[6px] transition-colors disabled:opacity-50"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : subTab === 'social' ? (
          /* SOCIAL CAMPAIGNS LISTING TABLE */
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-[#F9F7F4] border-b border-black/6">
                  {['Post details', 'Target Platforms', 'Content Preview', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-[10px] font-bold text-[#888] uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/4">
                {filteredSocial.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-[#BBB]">
                      <Megaphone size={28} className="mx-auto mb-2 opacity-20" />
                      No social media post campaigns found.
                    </td>
                  </tr>
                ) : (
                  filteredSocial.map(c => (
                    <tr key={c.id} className="hover:bg-[#F9F7F4] transition-colors">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-[#1A1A1A] truncate max-w-[180px]">{c.name}</p>
                        <p className="text-[11px] text-[#888] truncate max-w-[180px] mt-0.5">{c.description || 'No description'}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1.5">
                          {c.socialPlatforms?.map((p: string) => (
                            <span
                              key={p}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-[#444] bg-[#F5F1EB] border border-black/5 px-2 py-0.5 rounded-full"
                            >
                              {p === 'FACEBOOK' && <Facebook size={10} className="text-[#1877F2]" />}
                              {p === 'INSTAGRAM' && <Instagram size={10} className="text-[#E1306C]" />}
                              {p === 'LINKEDIN' && <Linkedin size={10} className="text-[#0A66C2]" />}
                              {p.charAt(0) + p.slice(1).toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="text-xs text-[#555] line-clamp-2 max-w-xs leading-relaxed">
                          {c.socialContent?.text || '—'}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>
                          {c.status?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          {c.status === 'DRAFT' && (
                            <button
                              onClick={() => handlePublishSocial(c.id)}
                              disabled={executingId === c.id}
                              className="flex items-center gap-1 text-[11px] font-bold text-pink-600 hover:text-pink-800 bg-pink-50 px-2.5 py-1 rounded-[6px] transition-colors disabled:opacity-50"
                            >
                              {executingId === c.id ? <Loader2 size={11} className="animate-spin" /> : <Send size={11} />}
                              Publish
                            </button>
                          )}
                          {c.status !== 'DRAFT' && (
                            <button
                              onClick={() => router.push(`/marketing/campaigns/social/${c.id}`)}
                              className="p-1 text-[#999] hover:text-pink-600 hover:bg-pink-50 rounded-[6px] transition-colors"
                              title="View social stats"
                            >
                              <BarChart3 size={15} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteCampaign(c.id, 'SOCIAL', c.name)}
                            disabled={deletingId === c.id}
                            className="p-1 text-[#BBB] hover:text-red-600 hover:bg-red-50 rounded-[6px] transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {/* ── NEW: Paid Ads listing */}
      {subTab === 'ads' && (
        <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
          {loading ? (
            <div className="px-6 py-20 text-center text-[#BBB] text-[13px]">
              <Loader2 size={24} className="animate-spin mx-auto mb-2 text-violet-600" />
              Loading ad campaigns...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-[#F9F7F4] border-b border-black/6">
                    {['Campaign', 'Platform', 'Objective', 'Budget', 'Metrics', 'Status', 'Actions'].map(h => (
                      <th key={h} className="px-5 py-3.5 text-left text-[10px] font-bold text-[#888] uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/4">
                  {adCampaigns.filter(c => {
                    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
                    const matchStatus = !filterStatus || c.status === filterStatus;
                    return matchSearch && matchStatus;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center text-[#BBB]">
                        <BarChart2 size={28} className="mx-auto mb-2 opacity-20" />
                        No paid ad campaigns found.
                        <button onClick={() => router.push('/marketing/campaigns/new/ads')}
                          className="block mx-auto mt-3 text-[12px] font-bold text-violet-600 hover:text-violet-800 underline">
                          Create your first ad campaign →
                        </button>
                      </td>
                    </tr>
                  ) : (
                    adCampaigns.filter(c => {
                      const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
                      const matchStatus = !filterStatus || c.status === filterStatus;
                      return matchSearch && matchStatus;
                    }).map(c => {
                      const platColor: Record<string, string> = { META: '#1877F2', GOOGLE: '#EA4335', LINKEDIN: '#0A66C2' };
                      const platLabel: Record<string, string> = { META: 'Meta Ads', GOOGLE: 'Google Ads', LINKEDIN: 'LinkedIn Ads' };
                      const statusStyle: Record<string, string> = {
                        ACTIVE: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
                        DRAFT: 'bg-gray-50 text-gray-600 border border-gray-200',
                        PAUSED: 'bg-amber-50 text-amber-700 border border-amber-100',
                        FAILED: 'bg-red-50 text-red-600 border border-red-100',
                        COMPLETED: 'bg-blue-50 text-blue-700 border border-blue-100',
                      };
                      return (
                        <tr key={c.id} className="hover:bg-[#F9F7F4] transition-colors">
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-[#1A1A1A] truncate max-w-[160px]">{c.name}</p>
                            <p className="text-[11px] text-[#888] mt-0.5 truncate max-w-[160px]">{c.description || 'No description'}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-1 rounded-full border border-black/8 bg-[#F5F1EB]">
                              <span className="w-2 h-2 rounded-full" style={{ background: platColor[c.platform] || '#888' }} />
                              {platLabel[c.platform] || c.platform}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="text-[11px] font-bold text-[#555]">{c.objective?.replace('_', ' ')}</span>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="text-[12px] font-bold text-[#1A1A1A]">₹{Number(c.budgetAmount || 0).toLocaleString('en-IN')}</p>
                            <p className="text-[10px] text-[#999]">{c.budgetType === 'DAILY' ? '/day' : 'total'}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-1.5 text-[11px] text-[#555]">
                                <Eye size={10} className="text-[#BBB]" /> {(c.impressions || 0).toLocaleString('en-IN')} impr.
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] text-[#555]">
                                <MousePointer size={10} className="text-[#BBB]" /> {(c.clicks || 0).toLocaleString('en-IN')} clicks
                              </div>
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-violet-700">
                                <Target size={10} /> {c.leads || 0} leads
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[c.status] || statusStyle.DRAFT}`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => router.push(`/marketing/campaigns/ads/${c.id}`)}
                                className="p-1 text-[#999] hover:text-violet-600 hover:bg-violet-50 rounded-[6px] transition-colors"
                                title="View ad metrics"
                              >
                                <BarChart3 size={15} />
                              </button>
                              <button
                                onClick={() => handleDeleteCampaign(c.id, 'ADS', c.name)}
                                disabled={deletingId === c.id}
                                className="p-1 text-[#BBB] hover:text-red-600 hover:bg-red-50 rounded-[6px] transition-colors disabled:opacity-50"
                                title="Delete campaign"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );

  // ─── TAB: AUDIENCE ─────────────────────────────────────────────────────────────
  const AudienceTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-black/6 rounded-[16px] p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-8 h-8 rounded-[8px] bg-indigo-50 flex items-center justify-center">
            <Users size={15} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-[13px] font-bold text-[#1A1A1A] uppercase tracking-wider">Audience Segment Builder</p>
            <p className="text-[11px] text-[#999]">Filter your CRM database to define targets</p>
          </div>
        </div>
        <AudienceBuilder
          filters={audienceFilters}
          onFiltersChange={setAudienceFilters}
          programs={programs}
          users={users}
        />
      </div>
      <div className="bg-white border border-black/6 rounded-[16px] p-6 space-y-4">
        <h3 className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider border-b border-black/5 pb-2">Active filters metadata</h3>
        <div className="space-y-3">
          <p className="text-[12px] text-[#666] leading-relaxed">
            Configure segment criteria in the builder. These properties will isolate valid phone/email keys to avoid billing waste.
          </p>
          <div className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-4 space-y-2">
            {Object.entries(audienceFilters).map(([key, value]) =>
              value ? (
                <div key={key} className="flex items-center justify-between text-[12px]">
                  <span className="text-[#888] font-semibold capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-bold text-[#1A1A1A] bg-white border border-black/5 px-2 py-0.5 rounded-[6px]">{value}</span>
                </div>
              ) : null
            )}
            {!Object.values(audienceFilters).some(Boolean) && (
              <p className="text-[12px] text-[#BBB] text-center py-2">No active filter constraints. Targeting full database.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // ─── TAB: ANALYTICS ────────────────────────────────────────────────────────────
  const AnalyticsTab = () => {
    const activeCampaigns = campaigns.filter(c => c.status !== 'DRAFT');
    const completedCampaigns = campaigns.filter(c => ['COMPLETED', 'PUBLISHED'].includes(c.status));
    const totalSent = campaigns.reduce((acc, c) => acc + (c.sentCount || 0), 0);
    const totalTargeted = campaigns.reduce((acc, c) => acc + (c.targetCount || c.totalTargeted || 0), 0);
    const deliveryRate = totalTargeted > 0 ? Math.min(Math.round((totalSent / totalTargeted) * 100), 100) : 0;
    const successRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

    return (
      <div className="space-y-5">
        {/* Aggregate Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
            <div className="w-9 h-9 rounded-[10px] bg-indigo-50 flex items-center justify-center">
              <Send size={16} className="text-indigo-600" />
            </div>
            <p className="text-[22px] font-black text-[#1A1A1A] tracking-tight leading-none">{totalSent.toLocaleString('en-IN')}</p>
            <p className="text-[11px] text-[#888] font-medium">Total Messages Sent</p>
          </div>
          <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
            <div className="w-9 h-9 rounded-[10px] bg-emerald-50 flex items-center justify-center">
              <TrendingUp size={16} className="text-emerald-600" />
            </div>
            <p className="text-[22px] font-black text-[#1A1A1A] tracking-tight leading-none">{deliveryRate}%</p>
            <p className="text-[11px] text-[#888] font-medium">Overall Delivery Rate</p>
          </div>
          <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
            <div className="w-9 h-9 rounded-[10px] bg-violet-50 flex items-center justify-center">
              <CheckCircle size={16} className="text-violet-600" />
            </div>
            <p className="text-[22px] font-black text-[#1A1A1A] tracking-tight leading-none">{successRate}%</p>
            <p className="text-[11px] text-[#888] font-medium">Campaign Success Rate</p>
          </div>
          <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
            <div className="w-9 h-9 rounded-[10px] bg-pink-50 flex items-center justify-center">
              <Globe size={16} className="text-pink-600" />
            </div>
            <p className="text-[22px] font-black text-[#1A1A1A] tracking-tight leading-none">{socialCampaigns.length}</p>
            <p className="text-[11px] text-[#888] font-medium">Social Media Posts</p>
          </div>
        </div>

        {/* Delivery Progress Bar */}
        {totalTargeted > 0 && (
          <div className="bg-white border border-black/6 rounded-[16px] p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Overall Send Progress</p>
              <span className="text-[12px] font-bold text-[#1A1A1A]">{totalSent.toLocaleString('en-IN')} / {totalTargeted.toLocaleString('en-IN')} dispatched</span>
            </div>
            <div className="h-3 bg-[#F5F1EB] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-700"
                style={{ width: `${deliveryRate}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-[10px] text-[#BBB] font-semibold">
              <span>0</span>
              <span className="text-indigo-600 font-bold">{deliveryRate}% delivered</span>
              <span>{totalTargeted.toLocaleString('en-IN')}</span>
            </div>
          </div>
        )}

        {/* Per-campaign analytics list */}
        <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-black/5">
            <BarChart3 size={15} strokeWidth={2.5} className="text-[#888]" />
            <p className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider">Per-Campaign Breakdown</p>
          </div>

          {activeCampaigns.length === 0 ? (
            <div className="py-16 text-center text-[#BBB] text-[13px]">
              <BarChart3 size={32} className="mx-auto mb-3 opacity-20" />
              No executing or completed campaigns to show analytics.
            </div>
          ) : (
            <div className="divide-y divide-black/4">
              {activeCampaigns.map(c => {
                const isSocial = c.campaignKind === 'SOCIAL';
                const sent = c.sentCount || 0;
                const total = c.targetCount || c.totalTargeted || 0;
                const pct = total > 0 ? Math.min(Math.round((sent / total) * 100), 100) : 0;
                return (
                  <div key={c.id} className="py-4 px-5 hover:bg-[#F9F7F4] transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">{c.name}</p>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${statusStyle[c.status] || 'bg-gray-100'}`}>
                            {c.status.replace('_', ' ')}
                          </span>
                        </div>
                        {!isSocial && total > 0 && (
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex-1 h-1.5 bg-[#F5F1EB] rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] font-bold text-[#888] shrink-0">{sent}/{total} ({pct}%)</span>
                          </div>
                        )}
                        {isSocial && (
                          <div className="flex gap-1.5 mt-1">
                            {c.socialPlatforms?.map((p: string) => (
                              <span key={p} className="text-[9px] font-bold text-[#555] bg-[#F5F1EB] border border-black/5 px-1.5 py-0.5 rounded-full">{p}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => router.push(`/marketing/campaigns/${isSocial ? 'social' : 'direct'}/${c.id}`)}
                        className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 rounded-[8px] transition-colors shrink-0"
                      >
                        <Eye size={12} />
                        Dashboard
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabsList = [
    { key: 'overview' as Tab, label: 'Overview', icon: Megaphone },
    { key: 'campaigns' as Tab, label: 'Campaigns', icon: Layers },
    { key: 'audience' as Tab, label: 'Audience Segmenter', icon: Users },
    { key: 'analytics' as Tab, label: 'Analytics Panel', icon: BarChart3 },
  ];

  return (
    <>
      <MainLayout>
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black text-[#1A1A1A] tracking-tight">Marketing Center</h1>
            <p className="text-xs text-[#888] mt-0.5">Define multi-channel messaging flows and broadcast live social updates</p>
          </div>

          <button
            onClick={() => router.push('/marketing/campaigns/new')}
            className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] text-white text-[13px] font-bold px-5 py-2.5 rounded-[8px] transition-all shadow-sm"
          >
            <Plus size={15} /> New Campaign
          </button>
        </div>

        {/* Tabs list */}
        <div className="flex gap-1 mb-6 bg-[#F5F1EB] rounded-[10px] p-1 w-fit border border-black/4">
          {tabsList.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-[8px] text-[12px] font-bold transition-all duration-200 ${tab === key ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'
                }`}
            >
              <Icon size={12} />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content dispatcher */}
        <div className="space-y-6">
          {tab === 'overview' && OverviewTab()}
          {tab === 'campaigns' && CampaignsTab()}
          {tab === 'audience' && AudienceTab()}
          {tab === 'analytics' && <AnalyticsTab />}
        </div>
      </MainLayout>

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          campaignName={deleteTarget.name}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={!!deletingId}
        />
      )}
    </>
  );
}

