'use client';

import React, { useMemo, useEffect, useState, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell,
  BarChart as RechartsBarChart, Bar,
  AreaChart, Area,
} from 'recharts';
import {
  ChevronDown, Award, TrendingUp, Users, ChevronLeft, ChevronRight,
  Target, DollarSign, Activity, CheckCircle2, XCircle, AlertCircle,
  IndianRupeeIcon,
} from 'lucide-react';
import { useLeadStore, defaultColumns } from '@/store/useLeadStore';
import { useReportStore } from '@/store/useReportStore';
import { useAuthStore } from '@/store/auth.store';
import { DateRangePicker } from '@/components/shared/DateRangePicker';

// ── Stage config (matches nurturing board) ────────────────────────────────────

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

const SECTOR_DASHBOARD_LABELS: Record<string, {
  totalRevenue: string;
  convertedLeads: string;
  winRateLabel: string;
  openDeals: string;
  lostDealsLabel: string;
  avgCloseDays: string;
  todayLeads: string;
  todayCounseling: string;
  pendingFollowUps: string;
  applications: string;
  admissions: string;
  totalPipeline: string;
  pipelineSub: string;
  dealsCatalog: string;
  dealOwner: string;
  allOwners: string;
  agentPerformanceMatrix: string;
  agentsLabel: string;
  salesPipelineByAgent: string;
  noAgentData: string;
  sourceLabel: string;
  programLabel: string;
  noDealsFound: string;
  totalDealsLabel: string;
}> = {
  EDUCATION: {
    totalRevenue: 'Total Revenue',
    convertedLeads: 'Converted Leads',
    winRateLabel: 'Win rate',
    openDeals: 'Open Deals',
    lostDealsLabel: 'lost this period',
    avgCloseDays: 'Avg Close Days',
    todayLeads: "Today's Leads",
    todayCounseling: 'counseling sessions',
    pendingFollowUps: 'Pending Follow-Ups',
    applications: 'Applications',
    admissions: 'admissions',
    totalPipeline: 'Total Pipeline',
    pipelineSub: 'All active leads tracked',
    dealsCatalog: 'Deals Catalog',
    dealOwner: 'Deal Owner',
    allOwners: 'All Owners',
    agentPerformanceMatrix: 'Agent Performance Matrix',
    agentsLabel: 'agents',
    salesPipelineByAgent: 'Sales Pipeline by Agent',
    noAgentData: 'No Agent Data',
    sourceLabel: 'Source',
    programLabel: 'Program',
    noDealsFound: 'No Deals Found',
    totalDealsLabel: 'total deals',
  },
  REAL_ESTATE: {
    totalRevenue: 'Total Booking Value',
    convertedLeads: 'Bookings Closed',
    winRateLabel: 'Booking rate',
    openDeals: 'Active Deals',
    lostDealsLabel: 'lost this period',
    avgCloseDays: 'Avg Booking Days',
    todayLeads: "Today's Prospects",
    todayCounseling: 'site visits',
    pendingFollowUps: 'Pending Follow-Ups',
    applications: 'Bookings',
    admissions: 'deals closed',
    totalPipeline: 'Prospect Pipeline',
    pipelineSub: 'All active prospects tracked',
    dealsCatalog: 'Bookings Catalog',
    dealOwner: 'Agent',
    allOwners: 'All Agents',
    agentPerformanceMatrix: 'Broker Performance Matrix',
    agentsLabel: 'agents',
    salesPipelineByAgent: 'Sales Pipeline by Agent',
    noAgentData: 'No Agent Data',
    sourceLabel: 'Source',
    programLabel: 'Property',
    noDealsFound: 'No Bookings Found',
    totalDealsLabel: 'total bookings',
  },
  HEALTHCARE: {
    totalRevenue: 'Total Billing',
    convertedLeads: 'Admitted Patients',
    winRateLabel: 'Admission rate',
    openDeals: 'Active Cases',
    lostDealsLabel: 'lost this period',
    avgCloseDays: 'Avg Stay Days',
    todayLeads: "Today's Patient Leads",
    todayCounseling: 'consultations',
    pendingFollowUps: 'Pending Follow-Ups',
    applications: 'Treatments',
    admissions: 'admissions',
    totalPipeline: 'Patient Pipeline',
    pipelineSub: 'All active patients tracked',
    dealsCatalog: 'Patients Catalog',
    dealOwner: 'Practitioner',
    allOwners: 'All Staff',
    agentPerformanceMatrix: 'Staff Performance Matrix',
    agentsLabel: 'staff',
    salesPipelineByAgent: 'Pipeline by Staff',
    noAgentData: 'No Staff Data',
    sourceLabel: 'Referral Source',
    programLabel: 'Medical Service',
    noDealsFound: 'No Patients Found',
    totalDealsLabel: 'total patients',
  },
  GENERIC: {
    totalRevenue: 'Total Value',
    convertedLeads: 'Won Contracts',
    winRateLabel: 'Conversion rate',
    openDeals: 'Open Deals',
    lostDealsLabel: 'lost this period',
    avgCloseDays: 'Avg Cycle Days',
    todayLeads: "Today's Leads",
    todayCounseling: 'meetings',
    pendingFollowUps: 'Pending Follow-Ups',
    applications: 'Contracts',
    admissions: 'completions',
    totalPipeline: 'Pipeline',
    pipelineSub: 'All active leads tracked',
    dealsCatalog: 'Deals Catalog',
    dealOwner: 'Owner',
    allOwners: 'All Owners',
    agentPerformanceMatrix: 'Team Performance Matrix',
    agentsLabel: 'members',
    salesPipelineByAgent: 'Pipeline by Team Member',
    noAgentData: 'No Team Data',
    sourceLabel: 'Source',
    programLabel: 'Offering',
    noDealsFound: 'No Records Found',
    totalDealsLabel: 'total items',
  }
};

const STAGE_HEX: Record<string, string> = {
  'NEW': '#3b82f6',
  'CONTACTED': '#6366f1',
  'RESPONDED': '#06b6d4',
  'QUALIFIED': '#14b8a6',
  'MEETING SCHEDULED': '#f59e0b',
  'PROPOSAL SENT': '#a855f7',
  'NEGOTIATION': '#10b981',
  'CONVERTED': '#22c55e',
  'ON HOLD': '#94a3b8',
  'LOST': '#ef4444',
  'RE-ENGAGEMENT': '#f97316',
};

const WON_STAGES = ['CONVERTED'];
const TERMINAL_STAGES = ['CONVERTED', 'LOST'];

// ── Empty state helpers ───────────────────────────────────────────────────────

const EmptyState: React.FC<{ title: string; description: string; type?: 'chart' | 'pie' | 'table' }> = ({
  title, description, type = 'chart'
}) => (
  <div className="flex flex-col items-center justify-center text-center p-8 h-full w-full min-h-[160px] rounded-[12px] bg-black/[0.01] border border-dashed border-black/10 animate-in fade-in duration-300">
    <div className="w-10 h-10 mb-3 rounded-full bg-black/5 flex items-center justify-center">
      {type === 'pie' ? <Award size={18} className="text-black/20" /> :
        type === 'table' ? <Users size={18} className="text-black/20" /> :
          <TrendingUp size={18} className="text-black/20" />}
    </div>
    <h5 className="text-[11px] font-black uppercase tracking-[0.15em] text-[#1A1A1A] mb-1">{title}</h5>
    <p className="text-[10px] font-semibold text-slate-400 max-w-[240px] leading-relaxed">{description}</p>
  </div>
);

// ── Currency formatter ────────────────────────────────────────────────────────

const formatCurrency = (val: number) => {
  if (val >= 1_00_00_000) return `₹${(val / 1_00_00_000).toFixed(1)}Cr`;
  if (val >= 1_00_000) return `₹${(val / 1_00_000).toFixed(1)}L`;
  if (val >= 1_000) return `₹${(val / 1_000).toFixed(1)}K`;
  return `₹${val}`;
};

// ── Props ─────────────────────────────────────────────────────────────────────

interface AdminDashboardProps {
  metrics: any;
  leadStats: any;
  funnelData: any[];
  revenueTrend: any[];
  acquisitionData: any[];
  programData: any[];
  counselorData: any[];
  agentPerformance: any[];
  activeTab: 'overview' | 'agents' | 'deals';
}

// ── Component ─────────────────────────────────────────────────────────────────

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  metrics,
  leadStats,
  funnelData,
  revenueTrend,
  acquisitionData,
  counselorData,
  agentPerformance,
  activeTab,
}) => {
  // Stores
  const { user } = useAuthStore();
  const sector = user?.sector || 'GENERIC';
  const labels = SECTOR_DASHBOARD_LABELS[sector] || SECTOR_DASHBOARD_LABELS.GENERIC;

  const {
    leads, fetchLeads, total: totalLeadsInStore, totalPages, page: leadsPage,
    nurturingColumns, fetchStagesAndColumns,
  } = useLeadStore();
  const {
    dateRange, setDateRange,
    fetchFunnel, fetchLeadStats, fetchFinance, fetchCounselors, fetchAgentPerformance,
  } = useReportStore();

  // Stage config — dynamic from tenant, fallback to defaults
  const stageConfig = nurturingColumns.length > 0 ? nurturingColumns : defaultColumns;

  // ── Deals Tab Filter States ────────────────────────────────────────────────
  const [ownerFilter, setOwnerFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [dealsPage, setDealsPage] = useState(1);

  // Init: load stages
  useEffect(() => {
    if (nurturingColumns.length === 0) fetchStagesAndColumns();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Deals tab: fetch leads on filter/page change
  useEffect(() => {
    if (activeTab !== 'deals') return;
    const filters: any = {};
    if (ownerFilter !== 'all') filters.assignedId = ownerFilter;
    if (stageFilter !== 'all') filters.stage = stageFilter;
    fetchLeads(dealsPage, 20, filters);
  }, [activeTab, ownerFilter, stageFilter, dealsPage]); // eslint-disable-line react-hooks/exhaustive-deps

  // Date range change: update store, then refetch
  const handleDateRangeChange = useCallback((range: { startDate: string; endDate: string }) => {
    setDateRange(range);
    // Use setTimeout so the store state is set before fetches read it
    setTimeout(() => {
      fetchFunnel();
      fetchLeadStats();
      fetchFinance();
      fetchCounselors();
      fetchAgentPerformance();
    }, 0);
  }, [setDateRange, fetchFunnel, fetchLeadStats, fetchFinance, fetchCounselors, fetchAgentPerformance]);

  // ── Derived Metrics (all from real API data) ───────────────────────────────

  const wonDealsCount = useMemo(() =>
    leadStats?.leadsByStage?.reduce((acc: number, item: any) =>
      WON_STAGES.includes(item.stage) ? acc + (item._count?.id || 0) : acc
      , 0) || 0,
    [leadStats]);

  const lostDealsCount = useMemo(() =>
    leadStats?.leadsByStage?.find((s: any) => s.stage === 'LOST')?._count?.id || 0,
    [leadStats]);

  const totalStageCount = useMemo(() =>
    leadStats?.leadsByStage?.reduce((acc: number, item: any) => acc + (item._count?.id || 0), 0) || 0,
    [leadStats]);

  const openDealsCount = useMemo(() =>
    leadStats?.leadsByStage?.reduce((acc: number, item: any) =>
      !TERMINAL_STAGES.includes(item.stage) ? acc + (item._count?.id || 0) : acc
      , 0) || 0,
    [leadStats]);

  const winRatePercent = totalStageCount > 0
    ? ((wonDealsCount / totalStageCount) * 100).toFixed(1)
    : '0.0';

  // Average days to close — computed from actual leads in store (converted only)
  const avgDaysToClose = useMemo(() => {
    const converted = leads?.filter((l: any) => WON_STAGES.includes(l.stage)) || [];
    if (converted.length === 0) return null;
    const totalDays = converted.reduce((sum: number, lead: any) => {
      const ms = new Date(lead.updatedAt || lead.createdAt).getTime() - new Date(lead.createdAt).getTime();
      return sum + Math.max(0, ms / (1000 * 60 * 60 * 24));
    }, 0);
    return (totalDays / converted.length).toFixed(0);
  }, [leads]);

  // ── Chart Data ────────────────────────────────────────────────────────────

  // Revenue trend (line chart) — real payment data
  const revenueChartData = revenueTrend.map((r: any) => ({
    name: r.label,
    'Revenue (₹L)': Number((r.value / 1_00_000).toFixed(2)),
  }));

  // Stage pipeline pie — dynamic stages
  const pipelinePieData = useMemo(() => {
    if (!leadStats?.leadsByStage?.length) return [];
    return stageConfig
      .map((col: any) => {
        const stat = leadStats.leadsByStage.find((s: any) => s.stage === col.stage);
        return {
          name: col.label,
          stage: col.stage,
          value: stat?._count?.id || 0,
          color: STAGE_HEX[col.stage] || '#64748b',
        };
      })
      .filter((d: any) => d.value > 0);
  }, [leadStats, stageConfig]);

  // Leads by source pie — real leadSource groupBy
  const sourcePieColors = ['#3b82f6', '#06b6d4', '#10b981', '#8b5cf6', '#ec4899', '#f59e0b', '#ef4444', '#f97316'];
  const sourcePieData = useMemo(() => {
    if (!leadStats?.leadsBySource?.length) return [];
    return leadStats.leadsBySource
      .filter((s: any) => s.leadSource)
      .map((s: any, i: number) => ({
        name: s.leadSource,
        value: s._count.id,
        color: sourcePieColors[i % sourcePieColors.length],
      }));
  }, [leadStats]);

  // Daily acquisition trend
  const trendChartData = acquisitionData.slice(-14).map((d: any) => ({
    name: d.label,
    Leads: d.value,
  }));

  // Funnel bar chart (Leads → Counseling → Apps → Admissions)
  const funnelChartData = useMemo(() => {
    return funnelData
      .filter((f: any) => f.stage !== 'Upcoming Webinars')
      .map((f: any) => {
        const sectorMap = STAGE_LABEL_MAP[sector] || STAGE_LABEL_MAP.GENERIC;
        return {
          name: sectorMap[f.stage] || f.stage,
          count: f.count,
        };
      });
  }, [funnelData, sector]);

  // ── Agents Data (real per-stage breakdown) ────────────────────────────────

  const agentsMatrix = useMemo(() => {
    return (agentPerformance || []).map((agent: any) => {
      const stages = agent.stageBreakdown || {};
      const wonCount = WON_STAGES.reduce((sum: number, s: string) => sum + (stages[s] || 0), 0);
      const lostCount = stages['LOST'] || 0;
      const openCount = Math.max(0, agent.totalLeads - wonCount - lostCount);
      const winRate = agent.totalLeads > 0
        ? ((wonCount / agent.totalLeads) * 100).toFixed(1) + '%'
        : '0.0%';
      return { id: agent.id, name: agent.name, totalLeads: agent.totalLeads, openLeads: openCount, lostLeads: lostCount, wonLeads: wonCount, winRate, stageBreakdown: stages };
    });
  }, [agentPerformance]);

  // Stacked bar data — one entry per agent, keys = stage labels (from stageConfig)
  const agentsStackedData = useMemo(() => {
    return agentsMatrix.map((agent: any) => {
      const row: Record<string, any> = { name: agent.name.split(' ')[0] };
      stageConfig.forEach((col: any) => {
        row[col.label] = agent.stageBreakdown[col.stage] || 0;
      });
      return row;
    });
  }, [agentsMatrix, stageConfig]);

  // ── Deals Table ───────────────────────────────────────────────────────────

  // Distinct sources from leadsBySource
  const allSources = useMemo(() =>
    [...new Set((leadStats?.leadsBySource || []).map((s: any) => s.leadSource).filter(Boolean))] as string[],
    [leadStats]);

  const dealsList = useMemo(() => {
    let filtered = [...(leads || [])];
    if (sourceFilter !== 'all') {
      filtered = filtered.filter((l: any) => l.leadSource === sourceFilter);
    }
    return filtered.map((l: any) => {
      const stage = l.stage || 'NEW';
      const stageLabel = stageConfig.find((c: any) => c.stage === stage)?.label || stage;
      const isWon = WON_STAGES.includes(stage);
      const isLost = stage === 'LOST';
      const lastActivity = l.updatedAt || l.createdAt;
      const rottenDays = Math.floor((Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24));
      return {
        id: l.id.slice(0, 8),
        fullId: l.id,
        title: l.name,
        owner: l.assignedTo?.name || 'Unassigned',
        ownerId: l.assignedId,
        stage,
        stageLabel,
        stageColor: STAGE_HEX[stage] || '#64748b',
        status: isWon ? 'won' : isLost ? 'lost' : 'open',
        source: l.leadSource || '—',
        catalog: l.catalog?.name || '—',
        rottenDays: rottenDays > 7 ? rottenDays : null,
        createdAt: new Date(l.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      };
    });
  }, [leads, sourceFilter, stageConfig]);

  // ── Shared Tooltip Style ──────────────────────────────────────────────────
  const tooltipStyle = {
    backgroundColor: '#fff',
    borderColor: 'rgba(26,26,26,0.1)',
    color: '#1A1A1A',
    fontSize: 10,
    borderRadius: 8,
  };

  const cardCls = 'p-5 rounded-[16px] border border-black/10 bg-white shadow-sm transition-all hover:border-black/20';
  const sectionHeaderCls = 'flex items-center gap-2 border-b border-black/10 pb-3 mb-4';
  const sectionTitleCls = 'text-[10px] font-black tracking-[0.05em] text-[#1A1A1A]';

  // ── Overview stat cards row ───────────────────────────────────────────────
  const statCards = [
    {
      label: labels.totalRevenue,
      value: formatCurrency(metrics.revenue || 0),
      sub: `${metrics.collectionRate || 0}% collection rate`,
      icon: IndianRupeeIcon,
      color: '#030303ff',
    },
    {
      label: labels.convertedLeads,
      value: wonDealsCount.toString(),
      sub: `${labels.winRateLabel}: ${winRatePercent}%`,
      icon: CheckCircle2,
      color: '#3b82f6',
    },
    {
      label: labels.openDeals,
      value: openDealsCount.toString(),
      sub: `${lostDealsCount} ${labels.lostDealsLabel}`,
      icon: Activity,
      color: '#f59e0b',
    },
    {
      label: labels.avgCloseDays,
      value: avgDaysToClose ? `${avgDaysToClose}d` : '—',
      sub: avgDaysToClose ? 'From create → convert' : 'No conversions yet',
      icon: Target,
      color: '#8b5cf6',
    },
    {
      label: labels.todayLeads,
      value: (leadStats?.leadsToday || 0).toString(),
      sub: `${leadStats?.counselingToday || 0} ${labels.todayCounseling}`,
      icon: TrendingUp,
      color: '#06b6d4',
    },
    {
      label: labels.pendingFollowUps,
      value: (leadStats?.pendingFollowUps || 0).toString(),
      sub: `${leadStats?.interactionToday || 0} interactions today`,
      icon: AlertCircle,
      color: '#f97316',
    },
    {
      label: labels.applications,
      value: (metrics.applications || 0).toString(),
      sub: `${metrics.admissions || 0} ${labels.admissions}`,
      icon: Award,
      color: '#ec4899',
    },
    {
      label: labels.totalPipeline,
      value: totalStageCount.toString(),
      sub: labels.pipelineSub,
      icon: Users,
      color: '#1A1A1A',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">

      {/* ── Date Range Filter Bar ─────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Report Period</span>
          <DateRangePicker value={dateRange} onChange={handleDateRangeChange} />
        </div>
        <p className="text-[9px] font-semibold text-slate-400">
          All metrics update automatically when you change the date range
        </p>
      </div>

      {/* ── Main grid: 4-col content + 1-col sidebar ─────────────────────── */}
      <div className="grid grid-cols-5 gap-6 items-start">

        {/* Content area: 4 cols */}
        <div className="col-span-4 space-y-6">

          {/* ── OVERVIEW TAB ─────────────────────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className="space-y-6">

              {/* 8 real metric stat cards */}
              <div className="grid grid-cols-4 gap-4">
                {statCards.map((card, idx) => (
                  <div key={`${card.label}-${idx}`} className="p-4 rounded-[16px] bg-white border border-black/10 shadow-sm hover:border-black/20 transition-all group">
                    {/* <div className="flex items-start justify-between mb-3">
                      <div
                        className="w-8 h-8 rounded-[10px] flex items-center justify-center"
                        style={{ backgroundColor: card.color + '15' }}
                      >
                        <card.icon size={15} style={{ color: card.color }} />
                      </div>
                    </div> */}
                    <p className="text-[10px] font-bold text-slate-500 mb-0.5">{card.label}</p>
                    <p className="text-xl font-black text-[#1A1A1A] leading-none mb-1">{card.value}</p>
                    <p className="text-[9px] font-semibold text-slate-400">{card.sub}</p>
                  </div>
                ))}
              </div>

              {/* Revenue Trend Line Chart */}
              <div className={cardCls}>
                <div className={sectionHeaderCls}>
                  <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                  <h4 className={sectionTitleCls}>Revenue Trend</h4>
                  <span className="ml-auto text-[9px] font-semibold text-slate-400">Monthly payments received</span>
                </div>
                <div className="h-56">
                  {revenueChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueChartData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,26,26,0.05)" vertical={false} />
                        <XAxis dataKey="name" stroke="#1A1A1A" fontSize={9} tickLine={false} />
                        <YAxis stroke="#1A1A1A" fontSize={9} tickLine={false} tickFormatter={(v) => `₹${v}L`} />
                        <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [`₹${v}L`, 'Revenue']} />
                        <Area dataKey="Revenue (₹L)" stroke="#22c55e" fill="url(#revenueGrad)" strokeWidth={2} dot={{ r: 3, fill: '#22c55e' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState title="No Revenue Data" description="No successful payments found in this period." type="chart" />
                  )}
                </div>
              </div>

              {/* Two charts in row: Pipeline Pie + Leads by Source Pie */}
              <div className="grid grid-cols-2 gap-6">
                {/* Sales Pipeline Pie */}
                <div className={cardCls}>
                  <div className={sectionHeaderCls}>
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h4 className={sectionTitleCls}>Sales Pipeline by Stage</h4>
                  </div>
                  <div className="h-52">
                    {pipelinePieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie data={pipelinePieData} cx="40%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={2} dataKey="value" nameKey="name" strokeWidth={2} stroke="#fff">
                            {pipelinePieData.map((entry: any, i: number) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend layout="vertical" verticalAlign="middle" align="right" iconType="square" wrapperStyle={{ fontSize: 9 }} />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState title="No Stage Data" description="No leads with stage data in this period." type="pie" />
                    )}
                  </div>
                </div>

                {/* Leads by Source Pie */}
                <div className={cardCls}>
                  <div className={sectionHeaderCls}>
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h4 className={sectionTitleCls}>{sector === 'REAL_ESTATE' ? 'Prospects by Source' : sector === 'HEALTHCARE' ? 'Patients by Source' : 'Leads by Source'}</h4>
                  </div>
                  <div className="h-52">
                    {sourcePieData.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsPieChart>
                          <Pie data={sourcePieData} cx="40%" cy="50%" innerRadius={50} outerRadius={72} paddingAngle={2} dataKey="value" nameKey="name" strokeWidth={2} stroke="#fff">
                            {sourcePieData.map((entry: any, i: number) => (
                              <Cell key={i} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} />
                          <Legend layout="vertical" verticalAlign="middle" align="right" iconType="square" wrapperStyle={{ fontSize: 9 }} />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState title="No Source Data" description={`No ${sector === 'REAL_ESTATE' ? 'prospect' : sector === 'HEALTHCARE' ? 'patient' : 'lead'} source data available.`} type="pie" />
                    )}
                  </div>
                </div>
              </div>

              {/* Conversion Funnel + Daily Trend */}
              <div className="grid grid-cols-2 gap-6">
                {/* Conversion Funnel Bar */}
                <div className={cardCls}>
                  <div className={sectionHeaderCls}>
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h4 className={sectionTitleCls}>Conversion Funnel</h4>
                  </div>
                  <div className="h-52">
                    {funnelChartData.some((d: any) => d.count > 0) ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsBarChart data={funnelChartData} margin={{ top: 4, right: 8, left: -10, bottom: 4 }} barSize={28}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,26,26,0.05)" vertical={false} />
                          <XAxis dataKey="name" stroke="#1A1A1A" fontSize={9} tickLine={false} />
                          <YAxis stroke="#1A1A1A" fontSize={9} tickLine={false} allowDecimals={false} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                            {funnelChartData.map((_: any, i: number) => {
                              const cols = ['#3b82f6', '#06b6d4', '#a855f7', '#22c55e'];
                              return <Cell key={i} fill={cols[i % cols.length]} />;
                            })}
                          </Bar>
                        </RechartsBarChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState title="No Funnel Data" description="No pipeline data for this period." type="chart" />
                    )}
                  </div>
                </div>

                {/* Daily Lead Acquisition Trend */}
                <div className={cardCls}>
                  <div className={sectionHeaderCls}>
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h4 className={sectionTitleCls}>{sector === 'REAL_ESTATE' ? 'Daily Prospect Acquisition' : sector === 'HEALTHCARE' ? 'Daily Patient Acquisition' : 'Daily Lead Acquisition'}</h4>
                    <span className="ml-auto text-[9px] font-semibold text-slate-400">Last 14 days</span>
                  </div>
                  <div className="h-52">
                    {trendChartData.some((d: any) => d.Leads > 0) ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendChartData} margin={{ top: 4, right: 4, left: -10, bottom: 4 }}>
                          <defs>
                            <linearGradient id="acqGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,26,26,0.05)" vertical={false} />
                          <XAxis dataKey="name" stroke="#1A1A1A" fontSize={9} tickLine={false} />
                          <YAxis stroke="#1A1A1A" fontSize={9} tickLine={false} allowDecimals={false} />
                          <Tooltip contentStyle={tooltipStyle} />
                          <Area dataKey="Leads" name={sector === 'REAL_ESTATE' ? 'Prospects' : sector === 'HEALTHCARE' ? 'Patients' : 'Leads'} stroke="#3b82f6" fill="url(#acqGrad)" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    ) : (
                      <EmptyState title="No Acquisition Data" description={`No daily ${sector === 'REAL_ESTATE' ? 'prospect' : sector === 'HEALTHCARE' ? 'patient' : 'lead'} data for this period.`} type="chart" />
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ── AGENTS TAB ────────────────────────────────────────────────── */}
          {activeTab === 'agents' && (
            <div className="space-y-6">

              {/* Agent Performance Matrix */}
              <div className="rounded-[16px] overflow-hidden border border-black/10 bg-white shadow-sm">
                <div className="p-5 border-b border-black/10 flex justify-between items-center bg-gray-50">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h3 className="text-[10px] font-black tracking-[0.05em] text-[#1A1A1A]">{labels.agentPerformanceMatrix}</h3>
                  </div>
                  <span className="text-[8px] font-bold uppercase tracking-widest border border-black/10 px-2.5 py-1 bg-white text-[#1A1A1A] rounded-[8px]">
                    {agentsMatrix.length} {labels.agentsLabel}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  {agentsMatrix.length > 0 ? (
                    <table className="w-full text-left border-collapse min-w-[600px]">
                      <thead>
                        <tr className="bg-[#1A1A1A] text-[#F5F1EB] text-[9px] font-bold tracking-[0.05em]">
                          <th className="py-3 pl-6 font-bold">{sector === 'REAL_ESTATE' ? 'Agent' : sector === 'HEALTHCARE' ? 'Staff' : 'Agent'}</th>
                          <th className="py-3">Total {sector === 'REAL_ESTATE' ? 'Prospects' : sector === 'HEALTHCARE' ? 'Patients' : 'Leads'}</th>
                          <th className="py-3 text-emerald-400">Converted</th>
                          <th className="py-3 text-rose-400">Lost</th>
                          <th className="py-3">Open</th>
                          <th className="py-3 pr-6">Win Rate</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5 text-xs">
                        {agentsMatrix.map((agent: any) => (
                          <tr key={agent.id} className="hover:bg-black/[0.01] transition-colors">
                            <td className="py-3 pl-6 font-bold text-[#1A1A1A] capitalize">{agent.name}</td>
                            <td className="py-3 font-semibold text-slate-600">{agent.totalLeads}</td>
                            <td className="py-3">
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-[6px] w-fit">
                                <CheckCircle2 size={10} /> {agent.wonLeads}
                              </span>
                            </td>
                            <td className="py-3">
                              <span className="flex items-center gap-1.5 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-[6px] w-fit">
                                <XCircle size={10} /> {agent.lostLeads}
                              </span>
                            </td>
                            <td className="py-3 font-semibold text-slate-600">{agent.openLeads}</td>
                            <td className="py-3 pr-6">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-black/5 rounded-full overflow-hidden max-w-[60px]">
                                  <div
                                    className="h-full bg-[#22c55e] rounded-full"
                                    style={{ width: agent.winRate }}
                                  />
                                </div>
                                <span className="text-[10px] font-black text-[#1A1A1A]">{agent.winRate}</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-6">
                      <EmptyState title={labels.noAgentData} description={`No ${sector === 'REAL_ESTATE' ? 'prospects' : sector === 'HEALTHCARE' ? 'patients' : 'leads'} assigned to ${labels.agentsLabel} in this period.`} type="table" />
                    </div>
                  )}
                </div>
              </div>

              {/* Stacked Pipeline by Agent */}
              <div className={cardCls}>
                <div className={sectionHeaderCls}>
                  <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                  <h4 className={sectionTitleCls}>{labels.salesPipelineByAgent}</h4>
                  <span className="ml-auto text-[9px] font-semibold text-slate-400">Real stage breakdown per {sector === 'REAL_ESTATE' ? 'agent' : sector === 'HEALTHCARE' ? 'staff' : 'agent'}</span>
                </div>
                <div className="h-72">
                  {agentsStackedData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart
                        data={agentsStackedData}
                        layout="vertical"
                        margin={{ top: 0, right: 30, left: 40, bottom: 0 }}
                        barSize={10}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(26,26,26,0.05)" />
                        <XAxis type="number" stroke="#1A1A1A" fontSize={9} tickLine={false} allowDecimals={false} />
                        <YAxis dataKey="name" type="category" stroke="#1A1A1A" fontSize={9} tickLine={false} />
                        <Tooltip contentStyle={tooltipStyle} />
                        <Legend wrapperStyle={{ fontSize: 9 }} />
                        {stageConfig.map((col: any) => (
                          <Bar key={col.stage} dataKey={col.label} stackId="a" fill={STAGE_HEX[col.stage] || '#64748b'} />
                        ))}
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState title={labels.noAgentData} description={`No active pipeline data available per ${sector === 'REAL_ESTATE' ? 'agent' : sector === 'HEALTHCARE' ? 'staff' : 'agent'}.`} type="chart" />
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ── DEALS TAB ─────────────────────────────────────────────────── */}
          {activeTab === 'deals' && (
            <div className="space-y-6">
              <div className="rounded-[16px] overflow-hidden border border-black/10 bg-white shadow-sm">
                <div className="p-5 border-b border-black/10 flex justify-between items-center gap-4 bg-gray-50">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                    <h3 className="text-[10px] font-black tracking-[0.05em] text-[#1A1A1A]">{labels.dealsCatalog}</h3>
                  </div>
                  <span className="text-[8px] font-bold uppercase tracking-widest border border-black/10 px-2.5 py-1 bg-white text-[#1A1A1A] rounded-[8px]">
                    {totalLeadsInStore} {labels.totalDealsLabel}
                  </span>
                </div>
                <div className="overflow-x-auto">
                  {dealsList.length > 0 ? (
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead>
                        <tr className="bg-[#1A1A1A] text-[#F5F1EB] text-[9px] font-bold tracking-[0.05em]">
                          <th className="py-3 pl-6">ID</th>
                          <th className="py-3">{sector === 'REAL_ESTATE' ? 'Prospect Name' : sector === 'HEALTHCARE' ? 'Patient Name' : 'Lead Name'}</th>
                          <th className="py-3">{labels.dealOwner}</th>
                          <th className="py-3">Stage</th>
                          <th className="py-3">Status</th>
                          <th className="py-3">{labels.sourceLabel}</th>
                          <th className="py-3">{labels.programLabel}</th>
                          <th className="py-3 pr-6 text-center">Added</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/5 text-xs font-semibold">
                        {dealsList.map((deal: any) => (
                          <tr key={deal.fullId} className="hover:bg-black/[0.01] transition-colors">
                            <td className="py-3 pl-6 text-slate-400 font-mono text-[9px]">#{deal.id}</td>
                            <td className="py-3 font-bold text-[#1A1A1A] capitalize">{deal.title}</td>
                            <td className="py-3 text-slate-600 capitalize">{deal.owner}</td>
                            <td className="py-3">
                              <span
                                className="px-2.5 py-1 rounded-[8px] text-[9px] font-bold uppercase tracking-wider border"
                                style={{ color: deal.stageColor, backgroundColor: deal.stageColor + '15', borderColor: deal.stageColor + '30' }}
                              >
                                {deal.stageLabel}
                              </span>
                            </td>
                            <td className="py-3">
                              {deal.status === 'won' ? (
                                <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-[8px] w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Won
                                </span>
                              ) : deal.status === 'lost' ? (
                                <span className="flex items-center gap-1.5 text-[9px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-[8px] w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Lost
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 text-[9px] font-bold text-slate-700 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-[8px] w-fit">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> Open
                                </span>
                              )}
                            </td>
                            <td className="py-3 text-slate-500">{deal.source}</td>
                            <td className="py-3 text-slate-500">{deal.catalog}</td>
                            <td className="py-3 pr-6 text-center text-slate-400 text-[9px]">{deal.createdAt}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-6">
                      <EmptyState title={labels.noDealsFound} description={`No ${sector === 'REAL_ESTATE' ? 'prospects' : sector === 'HEALTHCARE' ? 'patients' : 'leads'} match your current filters.`} type="table" />
                    </div>
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="p-4 border-t border-black/5 flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-slate-400">
                      Page {dealsPage} of {totalPages} • {totalLeadsInStore} total
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={dealsPage <= 1}
                        onClick={() => setDealsPage(p => p - 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-[8px] border border-black/10 disabled:opacity-30 hover:bg-black/5 transition-all"
                      >
                        <ChevronLeft size={11} />
                      </button>
                      <span className="px-2 text-[10px] font-bold">{dealsPage}</span>
                      <button
                        type="button"
                        disabled={dealsPage >= totalPages}
                        onClick={() => setDealsPage(p => p + 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-[8px] border border-black/10 disabled:opacity-30 hover:bg-black/5 transition-all"
                      >
                        <ChevronRight size={11} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

        {/* ── RIGHT SIDEBAR ─────────────────────────────────────────────── */}
        <div className="space-y-4">

          {/* Filters Panel */}
          <div className="p-4 rounded-[16px] border border-black/10 bg-white shadow-sm space-y-4">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Filters</p>

            {/* Deal Owner */}
            <div>
              <span className="text-[9px] font-bold tracking-[0.05em] block mb-1.5 text-slate-500">{labels.dealOwner}</span>
              <div className="relative">
                <select
                  value={ownerFilter}
                  onChange={(e) => { setOwnerFilter(e.target.value); setDealsPage(1); }}
                  className="w-full border border-black/10 rounded-[8px] py-2 px-3 text-[10px] font-bold outline-none appearance-none bg-gray-50 text-[#1A1A1A] focus:border-black/40 transition-all"
                >
                  <option value="all">{labels.allOwners}</option>
                  {counselorData.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
              </div>
            </div>

            {/* Deal Stage */}
            <div>
              <span className="text-[9px] font-bold tracking-[0.05em] block mb-1.5 text-slate-500">Stage</span>
              <div className="relative">
                <select
                  value={stageFilter}
                  onChange={(e) => { setStageFilter(e.target.value); setDealsPage(1); }}
                  className="w-full border border-black/10 rounded-[8px] py-2 px-3 text-[10px] font-bold outline-none appearance-none bg-gray-50 text-[#1A1A1A] focus:border-black/40 transition-all"
                >
                  <option value="all">All Stages</option>
                  {stageConfig.map((col: any) => (
                    <option key={col.stage} value={col.stage}>{col.label}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
              </div>
            </div>

            {/* Lead Source */}
            <div>
              <span className="text-[9px] font-bold tracking-[0.05em] block mb-1.5 text-slate-500">{labels.sourceLabel}</span>
              <div className="relative">
                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value)}
                  className="w-full border border-black/10 rounded-[8px] py-2 px-3 text-[10px] font-bold outline-none appearance-none bg-gray-50 text-[#1A1A1A] focus:border-black/40 transition-all"
                >
                  <option value="all">All Sources</option>
                  {allSources.map((src) => (
                    <option key={src} value={src}>{src}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={12} />
              </div>
            </div>

            {/* Reset filters */}
            {(ownerFilter !== 'all' || stageFilter !== 'all' || sourceFilter !== 'all') && (
              <button
                type="button"
                onClick={() => { setOwnerFilter('all'); setStageFilter('all'); setSourceFilter('all'); setDealsPage(1); }}
                className="w-full py-2 border border-black/10 rounded-[8px] text-[9px] font-bold text-slate-500 hover:bg-black/5 transition-all"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Quick Stats */}
          <div className="p-4 rounded-[16px] border border-black/10 bg-white shadow-sm space-y-3">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Quick Stats</p>
            {[
              { label: labels.winRateLabel, value: `${winRatePercent}%`, color: '#22c55e' },
              { label: sector === 'REAL_ESTATE' ? 'Booked' : sector === 'HEALTHCARE' ? 'Admitted' : 'Converted', value: wonDealsCount, color: '#3b82f6' },
              { label: 'Open', value: openDealsCount, color: '#f59e0b' },
              { label: 'Lost', value: lostDealsCount, color: '#ef4444' },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-500">{stat.label}</span>
                <span className="text-[11px] font-black" style={{ color: stat.color }}>{stat.value}</span>
              </div>
            ))}
          </div>

          {/* Support card */}
          <div className="p-4 rounded-[16px] border border-black/10 bg-white shadow-sm hover:border-black/20 transition-all">
            <h5 className="text-[11px] font-bold text-[#1A1A1A] mb-2">Have questions?</h5>
            <div className="space-y-1 text-[9px] font-semibold">
              <p className="text-blue-600 hover:underline cursor-pointer">Dashboard setup guide</p>
              <p className="text-blue-600 hover:underline cursor-pointer">Get a demo</p>
              <p className="text-blue-600 hover:underline cursor-pointer">Contact support</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
