'use client';

import React from 'react';
import {
  Megaphone, Plus, Search, Calendar, MessageSquare, Check, X, BarChart3,
  Users, Send, Loader2, Mail, Phone, TrendingUp, DollarSign, Zap,
  Globe, Tag, Clock, Pause, Edit3, ChevronRight, Target,
  Layers, FileText, Eye, AlertCircle, Facebook, Instagram,
  CheckCircle, XCircle, Image as ImageIcon, Link2,
} from 'lucide-react';
import { MainLayout }         from '@/components/layout/MainLayout';
import CampaignDetailModal    from '@/components/marketing/CampaignDetailModal';
import AudienceBuilder        from '@/components/marketing/AudienceBuilder';

// ─── Campaign Type Metadata ───────────────────────────────────────────────────
const CAMPAIGN_TYPES = [
  { value: 'EMAIL',           label: 'Email Campaign',   icon: Mail,           channelMode: 'auto',   autoChannel: 'EMAIL' },
  { value: 'SMS',             label: 'SMS Campaign',     icon: Phone,          channelMode: 'auto',   autoChannel: 'SMS' },
  { value: 'WHATSAPP',        label: 'WhatsApp',         icon: MessageSquare,  channelMode: 'auto',   autoChannel: 'WHATSAPP' },
  { value: 'SOCIAL_MEDIA',    label: 'Social Media',     icon: Globe,          channelMode: 'social', autoChannel: 'SOCIAL' },
  { value: 'EVENT',           label: 'Event Campaign',   icon: Calendar,       channelMode: 'select', autoChannel: '' },
  { value: 'SURVEY',          label: 'Survey Campaign',  icon: FileText,       channelMode: 'select', autoChannel: '' },
  { value: 'LEAD_GENERATION', label: 'Lead Generation',  icon: Target,         channelMode: 'social', autoChannel: 'SOCIAL' },
  { value: 'AUTOMATION',      label: 'Automation',       icon: Zap,            channelMode: 'select', autoChannel: '' },
] as const;

type CampaignTypeValue = typeof CAMPAIGN_TYPES[number]['value'];

const SOCIAL_PLATFORMS = [
  { value: 'FACEBOOK',  label: 'Facebook',  icon: Facebook,  color: '#1877F2', bg: '#EBF5FF' },
  { value: 'INSTAGRAM', label: 'Instagram', icon: Instagram, color: '#E1306C', bg: '#FFF0F5' },
] as const;

const CHANNELS   = ['EMAIL', 'WHATSAPP', 'SMS'];
const SOURCES    = ['META', 'GOOGLE', 'ORGANIC', 'REFERRAL', 'WALK_IN', 'OTHER'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES   = ['DRAFT', 'SCHEDULED', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'];

// ─── Style Maps ────────────────────────────────────────────────────────────────
const statusStyle: Record<string, string> = {
  COMPLETED:   'bg-emerald-50 text-emerald-700 border border-emerald-100',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border border-blue-100',
  ACTIVE:      'bg-blue-50 text-blue-700 border border-blue-100',
  SCHEDULED:   'bg-violet-50 text-violet-700 border border-violet-100',
  PAUSED:      'bg-amber-50 text-amber-700 border border-amber-100',
  DRAFT:       'bg-[#F5F1EB] text-[#666] border border-black/6',
  CANCELLED:   'bg-red-50 text-red-600 border border-red-100',
};

const priorityStyle: Record<string, string> = {
  CRITICAL: 'bg-red-50 text-red-700 border border-red-100',
  HIGH:     'bg-orange-50 text-orange-700 border border-orange-100',
  MEDIUM:   'bg-amber-50 text-amber-700 border border-amber-100',
  LOW:      'bg-[#F5F1EB] text-[#666] border border-black/6',
};

const channelStyle: Record<string, string> = {
  WHATSAPP: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  EMAIL:    'bg-blue-50 text-blue-700 border border-blue-100',
  SMS:      'bg-amber-50 text-amber-700 border border-amber-100',
  SOCIAL:   'bg-pink-50 text-pink-700 border border-pink-100',
};

const channelIcon: Record<string, React.ReactNode> = {
  WHATSAPP: <MessageSquare size={11} />,
  EMAIL:    <Mail size={11} />,
  SMS:      <Phone size={11} />,
  SOCIAL:   <Globe size={11} />,
};

// ─── Subcomponents ─────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, icon: Icon, color }: { label: string; value: string | number; sub?: string; icon: any; color: string }) {
  return (
    <div className="bg-white border border-black/6 rounded-[16px] p-5 flex flex-col gap-3 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-[10px] flex items-center justify-center" style={{ background: color + '18' }}>
          <Icon size={18} style={{ color }} />
        </div>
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

// ─── Default form state ────────────────────────────────────────────────────────
const defaultFilters = () => ({ city: '', stage: '', tag: '', leadSource: '', programId: '', assignedId: '' });

const defaultForm = () => ({
  name:            '',
  type:            'EMAIL' as CampaignTypeValue,
  channel:         'EMAIL',
  source:          '',
  description:     '',
  budget:          '',
  goal:            '',
  priority:        'MEDIUM',
  tags:            '',
  startDate:       '',
  endDate:         '',
  templateId:      '',
  scheduledAt:     '',
  audienceFilters: defaultFilters(),
  // Social media specific
  socialPlatforms: [] as string[],
  socialMessage:   '',
  socialImageUrl:  '',
  socialLink:      '',
});

type Tab = 'overview' | 'campaigns' | 'audience' | 'analytics';

// ─── Smart Channel Mode Helper ────────────────────────────────────────────────
function getTypeConfig(typeValue: string) {
  return CAMPAIGN_TYPES.find(t => t.value === typeValue) ?? CAMPAIGN_TYPES[0];
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function MarketingPage() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  const [tab,            setTab]           = React.useState<Tab>('overview');
  const [campaigns,      setCampaigns]     = React.useState<any[]>([]);
  const [dashboard,      setDashboard]     = React.useState<any>(null);
  const [loading,        setLoading]       = React.useState(true);
  const [dashLoading,    setDashLoading]   = React.useState(true);
  const [showCreate,     setShowCreate]    = React.useState(false);
  const [analyticsId,    setAnalyticsId]   = React.useState<string | null>(null);
  const [editCampaign,   setEditCampaign]  = React.useState<any>(null);
  const [form,           setForm]          = React.useState(defaultForm());
  const [search,         setSearch]        = React.useState('');
  const [filterStatus,   setFilterStatus]  = React.useState('');
  const [filterType,     setFilterType]    = React.useState('');
  const [filterChannel,  setFilterChannel] = React.useState('');
  const [submitting,     setSubmitting]    = React.useState(false);
  const [posting,        setPosting]       = React.useState(false);
  const [postResult,     setPostResult]    = React.useState<any>(null);
  const [deleting,       setDeleting]      = React.useState<string | null>(null);
  const [programs,       setPrograms]      = React.useState<any[]>([]);
  const [users,          setUsers]         = React.useState<any[]>([]);
  const [audienceFilters, setAudienceFilters] = React.useState(defaultFilters());

  const token = () => localStorage.getItem('centracrm_token') || '';

  // ─── Derived type config ──────────────────────────────────────────────────────
  const typeConfig = getTypeConfig(form.type);
  const isSocial   = typeConfig.channelMode === 'social';
  const isAuto     = typeConfig.channelMode === 'auto';

  // When type changes, auto-set channel
  const handleTypeChange = (newType: string) => {
    const config = getTypeConfig(newType);
    setForm(prev => ({
      ...prev,
      type:           newType as CampaignTypeValue,
      channel:        config.channelMode === 'auto' ? config.autoChannel : prev.channel,
      socialPlatforms: [],
      postResult:     undefined,
    }));
    setPostResult(null);
  };

  // ─── Fetch helpers ─────────────────────────────────────────────────────────────
  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/marketing`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) setCampaigns(await res.json());
    } catch { /* silent */ } finally { setLoading(false); }
  };

  const fetchDashboard = async () => {
    setDashLoading(true);
    try {
      const res = await fetch(`${apiUrl}/marketing/dashboard`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) setDashboard(await res.json());
    } catch { /* silent */ } finally { setDashLoading(false); }
  };

  const fetchPrograms = async () => {
    try {
      const res = await fetch(`${apiUrl}/programs`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) setPrograms(await res.json());
    } catch { /* silent */ }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${apiUrl}/auth/users`, { headers: { Authorization: `Bearer ${token()}` } });
      if (res.ok) setUsers(await res.json());
    } catch { /* silent */ }
  };

  React.useEffect(() => {
    fetchCampaigns(); fetchDashboard(); fetchPrograms(); fetchUsers();
  }, []);

  // ─── Handlers ─────────────────────────────────────────────────────────────────
  const handleCreate = async () => {
    if (!form.name) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags:            form.tags ? form.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
        audienceFilters: form.audienceFilters,
        channel:         isAuto ? typeConfig.autoChannel : (isSocial ? 'SOCIAL' : form.channel),
      };
      const res = await fetch(`${apiUrl}/marketing`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body:    JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        // If social media type, post immediately if platforms selected
        if (isSocial && form.socialPlatforms.length > 0 && form.socialMessage) {
          await handleSocialPost(created.id);
        } else {
          closeModal();
        }
        fetchCampaigns(); fetchDashboard();
      }
    } catch { /* silent */ } finally { setSubmitting(false); }
  };

  const handleUpdate = async () => {
    if (!editCampaign || !form.name) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
      };
      const res = await fetch(`${apiUrl}/marketing/${editCampaign.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body:    JSON.stringify(payload),
      });
      if (res.ok) { closeModal(); fetchCampaigns(); fetchDashboard(); }
    } catch { /* silent */ } finally { setSubmitting(false); }
  };

  const handleSocialPost = async (campaignId?: string) => {
    if (!form.socialMessage || form.socialPlatforms.length === 0) return;
    setPosting(true);
    try {
      const res = await fetch(`${apiUrl}/marketing/social-post`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` },
        body:    JSON.stringify({
          campaignId:  campaignId || null,
          message:     form.socialMessage,
          imageUrl:    form.socialImageUrl || undefined,
          link:        form.socialLink     || undefined,
          platforms:   form.socialPlatforms,
        }),
      });
      const data = await res.json();
      setPostResult(data);
      fetchCampaigns(); fetchDashboard();
    } catch { /* silent */ } finally { setPosting(false); }
  };

  const handleExecute = async (id: string) => {
    try {
      await fetch(`${apiUrl}/marketing/${id}/execute`, { method: 'POST', headers: { Authorization: `Bearer ${token()}` } });
      fetchCampaigns(); fetchDashboard();
    } catch { /* silent */ }
  };

  const handlePause = async (id: string) => {
    try {
      await fetch(`${apiUrl}/marketing/${id}/pause`, { method: 'POST', headers: { Authorization: `Bearer ${token()}` } });
      fetchCampaigns(); fetchDashboard();
    } catch { /* silent */ }
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    try {
      await fetch(`${apiUrl}/marketing/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token()}` } });
      fetchCampaigns(); fetchDashboard();
    } catch { /* silent */ } finally { setDeleting(null); }
  };

  const openEdit = (c: any) => {
    setForm({
      name:            c.name         || '',
      type:            c.type         || 'EMAIL',
      channel:         c.channel      || 'EMAIL',
      source:          c.source       || '',
      description:     c.description  || '',
      budget:          c.budget       ? String(c.budget) : '',
      goal:            c.goal         || '',
      priority:        c.priority     || 'MEDIUM',
      tags:            Array.isArray(c.tags) ? c.tags.join(', ') : '',
      startDate:       c.startDate    ? c.startDate.slice(0, 10)  : '',
      endDate:         c.endDate      ? c.endDate.slice(0, 10)    : '',
      templateId:      c.templateId   || '',
      scheduledAt:     c.scheduledAt  ? c.scheduledAt.slice(0, 16) : '',
      audienceFilters: c.audienceFilters || defaultFilters(),
      socialPlatforms: [],
      socialMessage:   '',
      socialImageUrl:  '',
      socialLink:      '',
    });
    setEditCampaign(c);
    setPostResult(null);
  };

  const closeModal = () => {
    setShowCreate(false);
    setEditCampaign(null);
    setForm(defaultForm());
    setPostResult(null);
  };

  const toggleSocialPlatform = (platform: string) => {
    setForm(prev => ({
      ...prev,
      socialPlatforms: prev.socialPlatforms.includes(platform)
        ? prev.socialPlatforms.filter(p => p !== platform)
        : [...prev.socialPlatforms, platform],
    }));
  };

  // ─── Filtered campaigns ────────────────────────────────────────────────────────
  const filtered = campaigns.filter(c => {
    const matchSearch  = !search        || c.name.toLowerCase().includes(search.toLowerCase());
    const matchStatus  = !filterStatus  || c.status  === filterStatus;
    const matchType    = !filterType    || c.type    === filterType;
    const matchChannel = !filterChannel || c.channel === filterChannel;
    return matchSearch && matchStatus && matchType && matchChannel;
  });

  const inputCls = 'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2.5 text-[13px] text-[#1A1A1A] outline-none focus:border-black/20 focus:ring-2 focus:ring-black/5 transition-all placeholder:text-[#BBB]';
  const labelCls = 'block text-[10px] font-bold text-[#888] uppercase tracking-wider mb-1.5';
  const isEdit   = Boolean(editCampaign);

  // ─── Tab: Overview ─────────────────────────────────────────────────────────────
  const OverviewTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Campaigns"    value={dashboard?.total ?? '—'}                                                  icon={Megaphone}   color="#6366F1" />
        <KpiCard label="Active / Scheduled" value={dashboard?.active ?? '—'}                                                 icon={Radio}       color="#0D9488" />
        <KpiCard label="Completed"          value={dashboard?.completed ?? '—'}                                              icon={Check}       color="#059669" />
        <KpiCard label="Total Reach"        value={dashboard?.totalReach?.toLocaleString('en-IN') ?? '—'}                    icon={Users}       color="#D97706" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Leads Generated"   value={dashboard?.totalLeadsGenerated?.toLocaleString('en-IN') ?? '—'}            icon={TrendingUp}  color="#7C3AED" />
        <KpiCard label="Total Budget"      value={dashboard?.totalBudget ? `₹${dashboard.totalBudget.toLocaleString('en-IN')}` : '—'} icon={DollarSign} color="#0EA5E9" />
        <KpiCard label="Paused"            value={dashboard?.paused ?? '—'}                                                  icon={Pause}       color="#F59E0B" />
        <KpiCard label="Draft"             value={dashboard?.draft ?? '—'}                                                   icon={Edit3}       color="#94A3B8" />
      </div>

      {/* Channel & Type Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-black/6 rounded-[16px] p-5">
          <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-4">Channel Breakdown</p>
          {dashboard?.channelBreakdown ? (
            <div className="space-y-3">
              {Object.entries(dashboard.channelBreakdown as Record<string, number>).map(([ch, count]) => {
                const pct = dashboard.total > 0 ? Math.round((count / dashboard.total) * 100) : 0;
                return (
                  <div key={ch}>
                    <div className="flex justify-between text-[12px] mb-1.5">
                      <span className="flex items-center gap-1.5 font-semibold text-[#555]">{channelIcon[ch]} {ch}</span>
                      <span className="font-bold text-[#1A1A1A]">{count} <span className="text-[#BBB] font-normal">({pct}%)</span></span>
                    </div>
                    <div className="h-2 bg-[#F5F1EB] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: ch === 'EMAIL' ? '#6366F1' : ch === 'WHATSAPP' ? '#10B981' : ch === 'SOCIAL' ? '#E1306C' : '#F59E0B' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p className="py-8 text-center text-[#BBB] text-[13px]">No data yet</p>}
        </div>

        <div className="bg-white border border-black/6 rounded-[16px] p-5">
          <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-4">Campaign Types</p>
          {dashboard?.typeBreakdown ? (
            <div className="space-y-2">
              {Object.entries(dashboard.typeBreakdown as Record<string, number>).map(([type, count]) => {
                const found = CAMPAIGN_TYPES.find(t => t.value === type);
                const Icon  = found?.icon || Megaphone;
                return (
                  <div key={type} className="flex items-center justify-between py-1.5 border-b border-black/4 last:border-0">
                    <span className="flex items-center gap-2 text-[12px] font-semibold text-[#555]"><Icon size={13} className="text-[#999]" />{found?.label || type}</span>
                    <span className="text-[12px] font-bold text-[#1A1A1A]">{count}</span>
                  </div>
                );
              })}
            </div>
          ) : <p className="py-8 text-center text-[#BBB] text-[13px]">No data yet</p>}
        </div>
      </div>

      {/* Recent Campaigns */}
      <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
        <div className="px-5 py-4 border-b border-black/6 flex items-center justify-between">
          <p className="text-[13px] font-bold text-[#1A1A1A]">Recent Campaigns</p>
          <button onClick={() => setTab('campaigns')} className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-colors">View All <ChevronRight size={12} /></button>
        </div>
        <div className="divide-y divide-black/4">
          {campaigns.slice(0, 5).map(c => (
            <div key={c.id} className="flex items-center px-5 py-3 hover:bg-[#F9F7F4] transition-colors gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">{c.name}</p>
                <TypeBadge type={c.type || 'EMAIL'} />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>{c.status?.replace('_', ' ')}</span>
              <button onClick={() => setAnalyticsId(c.id)} className="text-[#BBB] hover:text-indigo-600 transition-colors shrink-0"><BarChart3 size={15} /></button>
            </div>
          ))}
          {campaigns.length === 0 && (
            <div className="py-10 text-center text-[#BBB] text-[13px]">
              <Megaphone size={24} className="mx-auto mb-2 opacity-30" />No campaigns yet. Create your first one!
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ─── Tab: Campaigns ────────────────────────────────────────────────────────────
  const CampaignsTab = () => (
    <div className="space-y-4">
      <div className="bg-white border border-black/6 rounded-[16px] p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#BBB]" />
          <input type="text" placeholder="Search campaigns…" value={search} onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[13px] outline-none focus:border-black/20 transition-all placeholder:text-[#BBB]" />
        </div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#555] outline-none">
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#555] outline-none">
          <option value="">All Types</option>
          {CAMPAIGN_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
        <select value={filterChannel} onChange={e => setFilterChannel(e.target.value)} className="bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#555] outline-none">
          <option value="">All Channels</option>
          {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
          <option value="SOCIAL">Social Media</option>
        </select>
      </div>

      <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="bg-[#F9F7F4] border-b border-black/6">
                {['Campaign Name', 'Type', 'Channel', 'Priority', 'Reach', 'Budget', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3.5 text-left text-[10px] font-bold text-[#888] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/4">
              {loading ? (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-[#BBB] text-[13px]"><Loader2 size={18} className="animate-spin mx-auto mb-2" />Loading…</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-[#BBB] text-[13px]"><Megaphone size={28} className="mx-auto mb-3 opacity-20" />No campaigns found.</td></tr>
              ) : filtered.map(c => (
                <tr key={c.id} className="hover:bg-[#F9F7F4] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#1A1A1A] truncate max-w-[160px]">{c.name}</p>
                    {c.goal && <p className="text-[11px] text-[#999] truncate max-w-[160px]">{c.goal}</p>}
                  </td>
                  <td className="px-4 py-3"><TypeBadge type={c.type || 'EMAIL'} /></td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${channelStyle[c.channel] ?? channelStyle.EMAIL}`}>
                      {channelIcon[c.channel]} {c.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityStyle[c.priority] ?? priorityStyle.MEDIUM}`}>{c.priority || 'MEDIUM'}</span>
                  </td>
                  <td className="px-4 py-3 text-[#666] font-medium">{c.totalTargeted > 0 ? c.totalTargeted.toLocaleString('en-IN') : '—'}</td>
                  <td className="px-4 py-3 text-[#666]">{c.budget ? `₹${Number(c.budget).toLocaleString('en-IN')}` : '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[c.status] ?? statusStyle.DRAFT}`}>{c.status?.replace('_', ' ')}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {c.status === 'DRAFT' && c.channel !== 'SOCIAL' && (
                        <button onClick={() => handleExecute(c.id)} className="flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2 py-1 rounded-[6px] transition-colors">
                          <Send size={11} /> Execute
                        </button>
                      )}
                      {['IN_PROGRESS', 'SCHEDULED', 'ACTIVE'].includes(c.status) && (
                        <button onClick={() => handlePause(c.id)} className="flex items-center gap-1 text-[11px] font-bold text-amber-600 hover:text-amber-800 bg-amber-50 px-2 py-1 rounded-[6px] transition-colors">
                          <Pause size={11} /> Pause
                        </button>
                      )}
                      {['COMPLETED', 'IN_PROGRESS', 'PAUSED'].includes(c.status) && (
                        <button onClick={() => setAnalyticsId(c.id)} className="text-[#999] hover:text-indigo-600 transition-colors p-1 rounded-[6px] hover:bg-indigo-50"><BarChart3 size={14} /></button>
                      )}
                      {c.status === 'DRAFT' && (
                        <button onClick={() => openEdit(c)} className="text-[#999] hover:text-[#1A1A1A] transition-colors p-1 rounded-[6px] hover:bg-black/5"><Edit3 size={14} /></button>
                      )}
                      {!['IN_PROGRESS', 'ACTIVE'].includes(c.status) && (
                        <button onClick={() => handleDelete(c.id)} disabled={deleting === c.id} className="text-[#BBB] hover:text-red-500 transition-colors p-1 rounded-[6px] hover:bg-red-50 disabled:opacity-50">
                          {deleting === c.id ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  // ─── Tab: Audience ─────────────────────────────────────────────────────────────
  const AudienceTab = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white border border-black/6 rounded-[16px] p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-[8px] bg-indigo-50 flex items-center justify-center"><Users size={15} className="text-indigo-600" /></div>
          <div>
            <p className="text-[14px] font-bold text-[#1A1A1A]">Audience Segment Builder</p>
            <p className="text-[11px] text-[#999]">Filter your leads to define target audience</p>
          </div>
        </div>
        <AudienceBuilder filters={audienceFilters} onFiltersChange={setAudienceFilters} programs={programs} users={users} />
      </div>
      <div className="bg-white border border-black/6 rounded-[16px] p-6">
        <p className="text-[13px] font-bold text-[#1A1A1A] mb-4">Segment Info</p>
        <div className="space-y-3">
          <p className="text-[12px] text-[#666]">Use the segment builder to define exactly who should receive your campaign messages.</p>
          <div className="bg-[#F9F7F4] rounded-[12px] p-4 space-y-2">
            {Object.entries(audienceFilters).map(([key, value]) =>
              value ? (
                <div key={key} className="flex items-center justify-between text-[12px]">
                  <span className="text-[#999] capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-semibold text-[#1A1A1A] bg-white border border-black/6 px-2 py-0.5 rounded-[6px]">{value}</span>
                </div>
              ) : null
            )}
            {!Object.values(audienceFilters).some(Boolean) && (
              <p className="text-[12px] text-[#BBB] text-center py-2">No filters active — all leads will be targeted.</p>
            )}
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-[10px] p-3 flex gap-2">
            <AlertCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-700">Preview the audience count before creating a campaign.</p>
          </div>
        </div>
      </div>
    </div>
  );

  // ─── Tab: Analytics ────────────────────────────────────────────────────────────
  const AnalyticsTab = () => (
    <div className="bg-white border border-black/6 rounded-[16px] p-5">
      <p className="text-[13px] font-bold text-[#1A1A1A] mb-4">Campaign Performance</p>
      {campaigns.filter(c => ['COMPLETED', 'IN_PROGRESS', 'PAUSED'].includes(c.status)).length === 0 ? (
        <div className="py-12 text-center text-[#BBB] text-[13px]">
          <BarChart3 size={32} className="mx-auto mb-3 opacity-20" />Execute a campaign to see analytics.
        </div>
      ) : (
        <div className="divide-y divide-black/4">
          {campaigns.filter(c => ['COMPLETED', 'IN_PROGRESS', 'PAUSED'].includes(c.status)).map(c => (
            <div key={c.id} className="py-4 flex items-center gap-4 hover:bg-[#F9F7F4] -mx-5 px-5 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-[#1A1A1A] truncate">{c.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <TypeBadge type={c.type || 'EMAIL'} />
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[c.status]}`}>{c.status.replace('_', ' ')}</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[12px] font-bold text-[#1A1A1A]">{c.totalTargeted > 0 ? c.totalTargeted.toLocaleString('en-IN') : '—'}</p>
                <p className="text-[10px] text-[#999]">targeted</p>
              </div>
              <button onClick={() => setAnalyticsId(c.id)} className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-[8px] transition-colors shrink-0">
                <Eye size={12} /> View Stats
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // ─── Campaign Modal ─────────────────────────────────────────────────────────────
  const CampaignModal = () => {
    const TypeIcon = typeConfig.icon;
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="relative w-full max-w-2xl bg-white border border-black/8 rounded-[20px] shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
          {/* Header */}
          <div className="px-6 py-5 border-b border-black/6 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] flex items-center justify-center" style={{ background: isSocial ? '#FFF0F5' : '#F0F4FF' }}>
                <TypeIcon size={17} style={{ color: isSocial ? '#E1306C' : '#6366F1' }} />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#1A1A1A]">{isEdit ? 'Edit Campaign' : 'Create Campaign'}</h3>
                <p className="text-[11px] text-[#999] mt-0.5">
                  {isSocial ? 'Post directly to Facebook & Instagram' : isAuto ? `Sends via ${typeConfig.autoChannel}` : 'Define channel, audience & schedule'}
                </p>
              </div>
            </div>
            <button onClick={closeModal} className="w-8 h-8 rounded-[8px] hover:bg-[#F5F1EB] flex items-center justify-center text-[#888] transition-colors"><X size={16} /></button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5 overflow-y-auto flex-1">

            {/* ── Section: Campaign Type Selector ── */}
            <div>
              <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider mb-3 flex items-center gap-2">
                <Radio size={12} /> Campaign Type
              </p>
              <div className="grid grid-cols-4 gap-2">
                {CAMPAIGN_TYPES.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    onClick={() => handleTypeChange(value)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-[10px] border text-center transition-all duration-150 ${
                      form.type === value
                        ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm'
                        : 'bg-[#F9F7F4] border-black/8 text-[#555] hover:border-black/20 hover:bg-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span className="text-[10px] font-bold leading-tight">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* ── Channel indicator (auto) ── */}
            {isAuto && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-100 rounded-[8px]">
                {channelIcon[typeConfig.autoChannel]}
                <p className="text-[12px] text-blue-700 font-semibold">
                  This campaign will be sent via <strong>{typeConfig.autoChannel}</strong> — no channel selection needed.
                </p>
              </div>
            )}

            {/* ── Channel selector (select mode only) ── */}
            {!isSocial && !isAuto && (
              <div>
                <label className={labelCls}>Delivery Channel</label>
                <select value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })} className={inputCls}>
                  {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            )}

            {/* ── Social Media Platforms (social mode) ── */}
            {isSocial && (
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Globe size={12} /> Select Platforms to Post
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {SOCIAL_PLATFORMS.map(({ value, label, icon: PlatIcon, color, bg }) => {
                      const selected = form.socialPlatforms.includes(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => toggleSocialPlatform(value)}
                          className={`flex items-center gap-3 p-4 rounded-[12px] border-2 transition-all duration-150 text-left ${
                            selected ? 'border-current shadow-sm' : 'border-black/8 hover:border-black/20'
                          }`}
                          style={selected ? { borderColor: color, background: bg } : {}}
                        >
                          <PlatIcon size={22} style={{ color }} />
                          <div>
                            <p className="text-[13px] font-bold" style={{ color: selected ? color : '#1A1A1A' }}>{label}</p>
                            <p className="text-[10px] text-[#999]">{value === 'FACEBOOK' ? 'Page feed post' : 'Business account post'}</p>
                          </div>
                          {selected && <CheckCircle size={16} className="ml-auto shrink-0" style={{ color }} />}
                        </button>
                      );
                    })}
                  </div>
                  {form.socialPlatforms.length === 0 && (
                    <p className="text-[11px] text-amber-600 mt-2 flex items-center gap-1.5">
                      <AlertCircle size={12} /> Select at least one platform to post
                    </p>
                  )}
                </div>

                {/* Social Post Content */}
                {form.socialPlatforms.length > 0 && (
                  <div className="space-y-3 bg-[#F9F7F4] rounded-[12px] p-4">
                    <p className="text-[10px] font-bold text-[#888] uppercase tracking-wide">Post Content</p>
                    <div>
                      <label className={labelCls}>Caption / Message *</label>
                      <textarea
                        value={form.socialMessage}
                        onChange={e => setForm({ ...form, socialMessage: e.target.value })}
                        placeholder="Write your post content here…"
                        rows={4}
                        className={inputCls + ' resize-none'}
                      />
                      <p className="text-[10px] text-[#BBB] mt-1">{form.socialMessage.length} characters</p>
                    </div>
                    <div>
                      <label className={labelCls + ' flex items-center gap-1.5'}><ImageIcon size={11} /> Image URL (optional)</label>
                      <input type="url" value={form.socialImageUrl} onChange={e => setForm({ ...form, socialImageUrl: e.target.value })}
                        placeholder="https://your-server.com/uploads/image.jpg" className={inputCls} />
                      {form.socialPlatforms.includes('INSTAGRAM') && !form.socialImageUrl && (
                        <p className="text-[10px] text-amber-600 mt-1 flex items-center gap-1"><AlertCircle size={11} /> Instagram requires an image</p>
                      )}
                    </div>
                    <div>
                      <label className={labelCls + ' flex items-center gap-1.5'}><Link2 size={11} /> Link (optional, Facebook only)</label>
                      <input type="url" value={form.socialLink} onChange={e => setForm({ ...form, socialLink: e.target.value })}
                        placeholder="https://your-website.com" className={inputCls} />
                    </div>

                    {/* Post Result */}
                    {postResult && (
                      <div className="space-y-2 pt-1">
                        {postResult.posted?.map((r: any) => (
                          <div key={r.platform} className="flex items-center gap-2 text-[12px] text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-[8px] px-3 py-2">
                            <CheckCircle size={14} /> Posted to {r.platform} — Post ID: <code className="font-mono text-[11px]">{r.postId}</code>
                          </div>
                        ))}
                        {postResult.errors?.map((e: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-[12px] text-red-600 bg-red-50 border border-red-100 rounded-[8px] px-3 py-2">
                            <XCircle size={14} /> {e.platform}: {e.error}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Section: Basic Info ── */}
            <div>
              <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider mb-3 flex items-center gap-2">
                <Layers size={12} /> Campaign Details
              </p>
              <div className="space-y-3">
                <div>
                  <label className={labelCls}>Campaign Name *</label>
                  <input type="text" value={form.name} placeholder="e.g. Summer Intake 2026"
                    onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Description</label>
                  <textarea value={form.description} placeholder="What is this campaign about?"
                    onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className={inputCls + ' resize-none'} />
                </div>
                <div>
                  <label className={labelCls}>Campaign Goal</label>
                  <input type="text" value={form.goal} placeholder="e.g. Generate 200 leads for MBA program"
                    onChange={e => setForm({ ...form, goal: e.target.value })} className={inputCls} />
                </div>
              </div>
            </div>

            {/* ── Section: Source & Priority ── */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Source</label>
                <select value={form.source} onChange={e => setForm({ ...form, source: e.target.value })} className={inputCls}>
                  <option value="">Select source</option>
                  {SOURCES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={inputCls}>
                  {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {/* ── Section: Budget & Dates ── */}
            <div>
              <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider mb-3 flex items-center gap-2">
                <DollarSign size={12} /> Budget & Timeline
              </p>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Budget (₹)</label>
                  <input type="number" value={form.budget} placeholder="e.g. 50000"
                    onChange={e => setForm({ ...form, budget: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>End Date</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className={inputCls} />
                </div>
              </div>
            </div>

            {/* ── Section: Tags ── */}
            <div>
              <label className={labelCls + ' flex items-center gap-1.5'}><Tag size={11} /> Tags (comma separated)</label>
              <input type="text" value={form.tags} placeholder="e.g. MBA, 2026, Paid"
                onChange={e => setForm({ ...form, tags: e.target.value })} className={inputCls} />
            </div>

            {/* ── Section: Audience (hidden for pure social campaigns) ── */}
            {!isSocial && (
              <div>
                <p className="text-[10px] font-bold text-[#888] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Users size={12} /> Audience Segment
                </p>
                <div className="bg-[#F9F7F4] rounded-[12px] p-4">
                  <AudienceBuilder
                    filters={form.audienceFilters as any}
                    onFiltersChange={(f: any) => setForm({ ...form, audienceFilters: f })}
                    programs={programs}
                    users={users}
                  />
                </div>
              </div>
            )}

            {/* ── Section: Schedule (hidden for social) ── */}
            {!isSocial && (
              <div>
                <label className={labelCls + ' flex items-center gap-1.5'}><Clock size={11} /> Scheduled Send Time (optional)</label>
                <input type="datetime-local" value={form.scheduledAt}
                  onChange={e => setForm({ ...form, scheduledAt: e.target.value })} className={inputCls} />
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-black/6 bg-[#F9F7F4] flex gap-3 shrink-0">
            <button onClick={closeModal} className="flex-1 py-2.5 text-[13px] font-semibold text-[#555] hover:text-[#1A1A1A] hover:bg-black/5 rounded-[8px] transition-colors">
              Cancel
            </button>

            {/* Social: post immediately */}
            {isSocial && !isEdit && form.socialPlatforms.length > 0 && form.socialMessage && !postResult && (
              <button onClick={() => handleCreate()} disabled={!form.name || submitting || posting}
                className="flex-1 bg-gradient-to-r from-[#1877F2] to-[#E1306C] hover:opacity-90 disabled:opacity-50 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-all flex items-center justify-center gap-2">
                {(submitting || posting) ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
                Save & Post Now
              </button>
            )}

            {/* Social: only save */}
            {isSocial && !isEdit && (form.socialPlatforms.length === 0 || !form.socialMessage) && (
              <button onClick={handleCreate} disabled={!form.name || submitting}
                className="flex-1 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-colors flex items-center justify-center gap-2">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
                Save Campaign
              </button>
            )}

            {/* Post result close */}
            {postResult && (
              <button onClick={closeModal} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-colors">
                Done
              </button>
            )}

            {/* Non-social create */}
            {!isSocial && !isEdit && (
              <button onClick={handleCreate} disabled={!form.name || submitting}
                className="flex-1 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-colors flex items-center justify-center gap-2">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
                Create Campaign
              </button>
            )}

            {/* Edit save */}
            {isEdit && (
              <button onClick={handleUpdate} disabled={!form.name || submitting}
                className="flex-1 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-colors flex items-center justify-center gap-2">
                {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
                Save Changes
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ─── Render ────────────────────────────────────────────────────────────────────
  const tabs = [
    { key: 'overview'  as Tab, label: 'Overview',  icon: DashIcon },
    { key: 'campaigns' as Tab, label: 'Campaigns', icon: Megaphone },
    { key: 'audience'  as Tab, label: 'Audience',  icon: Users },
    { key: 'analytics' as Tab, label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <MainLayout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A] tracking-tight">Marketing Campaigns</h1>
          <p className="text-sm text-[#999] mt-0.5">Create, manage and track your marketing campaigns</p>
        </div>
        <button
          onClick={() => { setShowCreate(true); setEditCampaign(null); setForm(defaultForm()); setPostResult(null); }}
          className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] text-white text-[13px] font-semibold px-5 py-2.5 rounded-[8px] transition-colors self-start sm:self-auto">
          <Plus size={15} /> New Campaign
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-[#F5F1EB] rounded-[10px] p-1 w-fit">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-[8px] text-[12px] font-semibold transition-all duration-200 ${tab === key ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'}`}>
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {dashLoading && tab === 'overview' ? (
        <div className="flex items-center justify-center py-24"><Loader2 size={24} className="animate-spin text-[#BBB]" /></div>
      ) : (
        <>
          {tab === 'overview'  && OverviewTab()}
          {tab === 'campaigns' && CampaignsTab()}
          {tab === 'audience'  && AudienceTab()}
          {tab === 'analytics' && AnalyticsTab()}
        </>
      )}

      {/* Modals */}
      {(showCreate || Boolean(editCampaign)) && CampaignModal()}
      {analyticsId && <CampaignDetailModal campaignId={analyticsId} onClose={() => setAnalyticsId(null)} />}
    </MainLayout>
  );
}

// Inline SVG icon wrappers
function DashIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function Radio({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="2" /><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14" />
    </svg>
  );
}
