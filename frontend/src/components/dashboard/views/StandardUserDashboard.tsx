'use client';

import React from 'react';
import { MetricCard } from '../MetricCard';
import { DashboardFollowUps } from '../DashboardFollowUps';
import { DashboardTaskCenter } from '../DashboardTaskCenter';
import {
  Users, PhoneCall, Calendar, CheckCircle2, TrendingUp, MessageSquare, ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import {
  ResponsiveContainer, BarChart, Bar, Cell, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Legend,
} from 'recharts';
import { useLeadStore, defaultColumns } from '@/store/useLeadStore';
import { useAuthStore } from '@/store/auth.store';

const SECTOR_STANDARD_LABELS: Record<string, {
  myAssignedLeads: string;
  callsToday: string;
  pendingFollowUps: string;
  applicationsStarted: string;
  myLeadStageBreakdown: string;
  manageLeads: string;
  engagementTrend: string;
  salesPipeline: string;
  noStageData: string;
  noEngagementData: string;
  noPipelineData: string;
}> = {
  EDUCATION: {
    myAssignedLeads: 'MyAssignedLeads',
    callsToday: 'CallsToday',
    pendingFollowUps: 'PendingFollowUps',
    applicationsStarted: 'ApplicationsStarted',
    myLeadStageBreakdown: 'MyLeadStageBreakdown',
    manageLeads: 'ManageLeads',
    engagementTrend: 'EngagementTrendLast7Days',
    salesPipeline: 'SalesPipeline',
    noStageData: 'NoStageDataYet',
    noEngagementData: 'NoEngagementData',
    noPipelineData: 'NoPipelineData',
  },
  REAL_ESTATE: {
    myAssignedLeads: 'MyAssignedProspects',
    callsToday: 'CallsToday',
    pendingFollowUps: 'PendingFollowUps',
    applicationsStarted: 'BookingsStarted',
    myLeadStageBreakdown: 'MyProspectStageBreakdown',
    manageLeads: 'ManageProspects',
    engagementTrend: 'EngagementTrendLast7Days',
    salesPipeline: 'SalesPipeline',
    noStageData: 'NoStageDataYet',
    noEngagementData: 'NoEngagementData',
    noPipelineData: 'NoPipelineData',
  },
  HEALTHCARE: {
    myAssignedLeads: 'MyAssignedPatients',
    callsToday: 'CallsToday',
    pendingFollowUps: 'PendingFollowUps',
    applicationsStarted: 'TreatmentsStarted',
    myLeadStageBreakdown: 'MyPatientStageBreakdown',
    manageLeads: 'ManagePatients',
    engagementTrend: 'EngagementTrendLast7Days',
    salesPipeline: 'PatientPipeline',
    noStageData: 'NoStageDataYet',
    noEngagementData: 'NoEngagementData',
    noPipelineData: 'NoPipelineData',
  },
  GENERIC: {
    myAssignedLeads: 'MyAssignedLeads',
    callsToday: 'CallsToday',
    pendingFollowUps: 'PendingFollowUps',
    applicationsStarted: 'ContractsStarted',
    myLeadStageBreakdown: 'MyLeadStageBreakdown',
    manageLeads: 'ManageLeads',
    engagementTrend: 'EngagementTrendLast7Days',
    salesPipeline: 'Pipeline',
    noStageData: 'NoStageDataYet',
    noEngagementData: 'NoEngagementData',
    noPipelineData: 'NoPipelineData',
  }
};

interface StandardUserDashboardProps {
  metrics: any;
  leadStats: any;
  acquisitionData: any[];
  funnelData: any[];
}

// Stage hex colours — keyed by stage string exactly as stored in DB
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

const toPascalCase = (str: string): string =>
  str
    .toLowerCase()
    .trim()
    .replace(/[()]/g, '')
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');

export const StandardUserDashboard: React.FC<StandardUserDashboardProps> = ({
  metrics, leadStats, acquisitionData, funnelData,
}) => {
  const { user } = useAuthStore();
  const sector = user?.sector || 'GENERIC';
  const labels = SECTOR_STANDARD_LABELS[sector] || SECTOR_STANDARD_LABELS.GENERIC;

  // Pull dynamic stage config from the shared store
  const { nurturingColumns } = useLeadStore();
  const stageConfig = nurturingColumns.length > 0 ? nurturingColumns : defaultColumns;

  const themeStyles = {
    bg: '#ffffff',
    border: 'rgba(26, 26, 26, 0.1)',
    text: '#1A1A1A',
    cursor: 'rgba(26, 26, 26, 0.03)',
    stroke: '#1A1A1A',
    grid: 'rgba(26, 26, 26, 0.05)',
    tick: '#1A1A1A',
  };

  const tooltipStyle = {
    backgroundColor: themeStyles.bg,
    borderColor: themeStyles.border,
    color: themeStyles.text,
    fontSize: 10,
    borderRadius: 8,
  };

  // Build stage bar chart data — uses EXACT stage strings from DB
  const stageBarData = React.useMemo(() => {
    const stageMap: Record<string, number> = {};
    (leadStats?.leadsByStage || []).forEach((s: any) => {
      if (s._count?.id > 0) stageMap[s.stage] = s._count.id;
    });
    return stageConfig
      .map((col: any) => ({
        stage: col.label,
        count: stageMap[col.stage] || 0,
        color: STAGE_HEX[col.stage] || '#64748b',
      }))
      .filter((d) => d.count > 0);
  }, [leadStats, stageConfig]);

  // Pipeline donut — same source, grouped by nurturing stage order
  const pipelinePieData = React.useMemo(() => {
    const stageMap: Record<string, number> = {};
    (leadStats?.leadsByStage || []).forEach((s: any) => {
      if (s._count?.id > 0) stageMap[s.stage] = s._count.id;
    });
    return stageConfig
      .map((col: any) => ({
        stage: col.stage,
        name: col.label,
        count: stageMap[col.stage] || 0,
        color: STAGE_HEX[col.stage] || '#64748b',
      }))
      .filter((d) => d.count > 0);
  }, [leadStats, stageConfig]);

  // Acquisition trend — last 7 days
  const trendData = (acquisitionData || []).slice(-7).map((d: any) => ({
    label: d.label,
    value: d.value,
  }));

  const cardBg = 'bg-white rounded-[16px] border border-black/10 shadow-sm';
  const headerBg = 'bg-white border-b border-black/10';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">

      {/* metric cards row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          label={labels.myAssignedLeads}
          value={(metrics.totalLeads || 0).toString()}
          icon={Users}
          color="primary"
        />
        <MetricCard
          label={labels.callsToday}
          value={(leadStats?.interactionToday || 0).toString()}
          icon={PhoneCall}
          color="emerald"
          trend="active"
        />
        <MetricCard
          label={labels.pendingFollowUps}
          value={(leadStats?.pendingFollowUps || 0).toString()}
          icon={Calendar}
          color="amber"
        />
        <MetricCard
          label={labels.applicationsStarted}
          value={(metrics.applications || 0).toString()}
          icon={CheckCircle2}
          color="purple"
        />
      </div>

      {/* main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

        {/* left column — charts */}
        <div className="lg:col-span-2 space-y-8">

          {/* Lead Stage Distribution */}
          <div className={`border overflow-hidden transition-all ${cardBg}`}>
            <div className={`p-5 border-b flex justify-between items-center ${headerBg}`}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1A1A1A]">
                  {labels.myLeadStageBreakdown}
                </h2>
              </div>
              <Link
                href="/leads"
                className="text-[9px] font-bold text-slate-500 hover:text-[#1A1A1A] uppercase tracking-[0.15em] flex items-center gap-1 transition-colors"
              >
                {labels.manageLeads} <ChevronRight size={10} />
              </Link>
            </div>
            <div className="p-5">
              {stageBarData.length > 0 ? (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stageBarData} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={themeStyles.grid} vertical={false} />
                      <XAxis dataKey="stage" stroke={themeStyles.stroke} fontSize={9} tickLine={false} tick={{ fill: themeStyles.tick }} />
                      <YAxis stroke={themeStyles.stroke} fontSize={9} tickLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} cursor={{ fill: themeStyles.cursor }} />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                        {stageBarData.map((entry, i) => (
                          <Cell key={`cell-${i}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center">
                  <TrendingUp size={32} className="text-slate-300 mb-3" />
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{labels.noStageData}</p>
                </div>
              )}
            </div>
          </div>

          {/* Engagement Trend */}
          <div className={`border overflow-hidden transition-all ${cardBg}`}>
            <div className={`p-5 border-b flex justify-between items-center ${headerBg}`}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1A1A1A]">
                  {labels.engagementTrend}
                </h2>
              </div>
            </div>
            <div className="p-5">
              {trendData.length > 0 && trendData.some((d) => d.value > 0) ? (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={trendData} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={themeStyles.grid} vertical={false} />
                      <XAxis dataKey="label" stroke={themeStyles.stroke} fontSize={9} tickLine={false} tick={{ fill: themeStyles.tick }} />
                      <YAxis stroke={themeStyles.stroke} fontSize={9} tickLine={false} allowDecimals={false} />
                      <Tooltip contentStyle={tooltipStyle} cursor={{ fill: themeStyles.cursor }} />
                      <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-44 flex flex-col items-center justify-center">
                  <MessageSquare size={28} className="text-slate-300 mb-2" />
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{labels.noEngagementData}</p>
                </div>
              )}
            </div>
          </div>

          {/* Sales Pipeline Donut */}
          <div className={`border overflow-hidden transition-all ${cardBg}`}>
            <div className={`p-5 border-b ${headerBg}`}>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#1A1A1A]" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#1A1A1A]">
                  {labels.salesPipeline}
                </h2>
              </div>
            </div>
            <div className="p-5">
              {pipelinePieData.length > 0 ? (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pipelinePieData}
                        cx="45%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={82}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="name"
                        stroke={themeStyles.bg}
                        strokeWidth={2}
                      >
                        {pipelinePieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(val: any, name: any, props: any) => {
                          const total = pipelinePieData.reduce((s, d) => s + d.count, 0);
                          const pct = total > 0 ? Math.round((props.payload.count / total) * 100) : 0;
                          return [`${props.payload.count} (${pct}%)`, name];
                        }}
                      />
                      <Legend
                        layout="vertical"
                        verticalAlign="middle"
                        align="right"
                        iconType="square"
                        wrapperStyle={{ fontSize: '9px', color: themeStyles.text }}
                        formatter={(value, entry: any) => {
                          const total = pipelinePieData.reduce((s, d) => s + d.count, 0);
                          const pct = total > 0 ? Math.round((entry.payload.count / total) * 100) : 0;
                          return `${value} ${pct}%`;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-56 flex flex-col items-center justify-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{labels.noPipelineData}</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* right column — tasks + follow-ups */}
        <div className="space-y-8">
          <DashboardTaskCenter />
          <DashboardFollowUps />
        </div>

      </div>
    </div>
  );
};
