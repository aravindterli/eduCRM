'use client';

import React from 'react';
import { X, BarChart3, Loader2, TrendingUp, Users, Send, Mail, MessageSquare } from 'lucide-react';

interface CampaignDetailModalProps {
  campaignId: string;
  onClose:    () => void;
}

const statusStyle: Record<string, string> = {
  COMPLETED:   'bg-emerald-50 text-emerald-700 border border-emerald-100',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border border-blue-100',
  SCHEDULED:   'bg-violet-50 text-violet-700 border border-violet-100',
  PAUSED:      'bg-amber-50 text-amber-700 border border-amber-100',
  DRAFT:       'bg-[#F5F1EB] text-[#666] border border-black/6',
  CANCELLED:   'bg-red-50 text-red-600 border border-red-100',
};

const barColors: Record<string, string> = {
  sent:      '#6366F1',
  delivered: '#0D9488',
  opened:    '#7C3AED',
  clicked:   '#0EA5E9',
  replied:   '#EC4899',
  failed:    '#EF4444',
  converted: '#059669',
};

function MetricCard({ label, value, color, sub }: { label: string; value: number | string; color: string; sub?: string }) {
  return (
    <div className="bg-white border border-black/6 rounded-[12px] p-4">
      <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color }}>
        {label}
      </p>
      <p className="text-2xl font-bold text-[#1A1A1A]">{value}</p>
      {sub && <p className="text-[11px] text-[#999] mt-0.5">{sub}</p>}
    </div>
  );
}

function ProgressRow({ label, val, total, color }: { label: string; val: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((val / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-[12px] mb-1.5">
        <span className="font-semibold text-[#555]">{label}</span>
        <span className="font-bold text-[#1A1A1A]">
          {val} <span className="text-[#BBB] font-normal">/ {total}</span>
          <span className="ml-1 text-[10px] text-[#999]">({pct}%)</span>
        </span>
      </div>
      <div className="h-2 bg-[#F5F1EB] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

export default function CampaignDetailModal({ campaignId, onClose }: CampaignDetailModalProps) {
  const [data, setData]       = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  React.useEffect(() => {
    const fetch = async () => {
      try {
        const token = localStorage.getItem('centracrm_token');
        const res   = await window.fetch(`${apiUrl}/marketing/${campaignId}/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) setData(await res.json());
      } catch { /* silent */ } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [campaignId]);

  const channelIcon: Record<string, React.ReactNode> = {
    WHATSAPP: <MessageSquare size={13} />,
    EMAIL:    <Mail size={13} />,
    SMS:      <Send size={13} />,
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-[#F9F7F4] border border-black/8 rounded-[20px] shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">

        {/* Header */}
        <div className="px-6 py-5 border-b border-black/6 bg-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[10px] bg-indigo-50 flex items-center justify-center">
              <BarChart3 size={18} className="text-indigo-600" />
            </div>
            <div>
              <h3 className="text-[15px] font-bold text-[#1A1A1A]">
                {loading ? 'Loading…' : (data?.campaignName || 'Campaign Analytics')}
              </h3>
              {data && (
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle[data.status] ?? statusStyle.DRAFT}`}>
                    {data.status?.replace('_', ' ')}
                  </span>
                  {data.channel && (
                    <span className="text-[10px] text-[#999] flex items-center gap-1">
                      {channelIcon[data.channel]} {data.channel}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] hover:bg-[#F5F1EB] flex items-center justify-center text-[#888] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 text-[#BBB]">
              <Loader2 size={24} className="animate-spin mb-2" />
              <p className="text-[13px]">Loading analytics…</p>
            </div>
          ) : !data ? (
            <div className="text-center py-16 text-[#BBB] text-[13px]">Failed to load analytics.</div>
          ) : (
            <>
              {/* KPI Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <MetricCard label="Total Targeted" value={data.totalTargeted} color="#6366F1" />
                <MetricCard label="Leads Generated" value={data.leadsGenerated} color="#D97706" />
                <MetricCard label="Converted" value={data.converted} color="#059669"
                  sub={`${data.conversionRate}% rate`} />
                {data.budget ? (
                  <MetricCard label="ROI" value={data.roi ? `${data.roi}%` : '—'} color={Number(data.roi) >= 0 ? '#059669' : '#EF4444'}
                    sub={`₹${data.budget.toLocaleString('en-IN')} budget`} />
                ) : (
                  <MetricCard label="Delivery Rate" value={`${data.deliveryRate}%`} color="#0D9488" />
                )}
              </div>

              {/* Rate Cards */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Open Rate',    value: `${data.openRate}%`,       icon: Users,      color: '#7C3AED' },
                  { label: 'Click Rate',   value: `${data.clickRate}%`,      icon: TrendingUp, color: '#0EA5E9' },
                  { label: 'Conversion',   value: `${data.conversionRate}%`, icon: TrendingUp, color: '#059669' },
                ].map(({ label, value, icon: Icon, color }) => (
                  <div key={label} className="bg-white border border-black/6 rounded-[12px] p-4 text-center">
                    <Icon size={16} style={{ color }} className="mx-auto mb-1.5" />
                    <p className="text-[18px] font-bold text-[#1A1A1A]">{value}</p>
                    <p className="text-[10px] font-bold text-[#999] uppercase tracking-wide mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Delivery Funnel */}
              <div className="bg-white border border-black/6 rounded-[16px] p-5">
                <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-4">Delivery Funnel</p>
                <div className="space-y-4">
                  <ProgressRow label="Sent"      val={data.sent}      total={data.totalTargeted} color={barColors.sent} />
                  <ProgressRow label="Delivered" val={data.delivered} total={data.totalTargeted} color={barColors.delivered} />
                  <ProgressRow label="Opened"    val={data.opened}    total={data.totalTargeted} color={barColors.opened} />
                  <ProgressRow label="Clicked"   val={data.clicked}   total={data.totalTargeted} color={barColors.clicked} />
                  <ProgressRow label="Replied"   val={data.replied}   total={data.totalTargeted} color={barColors.replied} />
                  <ProgressRow label="Failed"    val={data.failed}    total={data.totalTargeted} color={barColors.failed} />
                </div>
              </div>

              {/* Conversion Funnel */}
              <div className="bg-white border border-black/6 rounded-[16px] p-5">
                <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide mb-4">Conversion Funnel</p>
                <ProgressRow label="Converted to Lead" val={data.leadsGenerated} total={data.totalTargeted} color={barColors.converted} />
                <div className="mt-4">
                  <ProgressRow label="Closed / Admitted" val={data.converted} total={data.leadsGenerated} color="#059669" />
                </div>
              </div>

              {/* Campaign Info */}
              {(data.goal || data.priority) && (
                <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-3">
                  <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide">Campaign Details</p>
                  {data.goal && (
                    <div>
                      <p className="text-[11px] text-[#999] mb-0.5">Goal</p>
                      <p className="text-[13px] text-[#1A1A1A] font-medium">{data.goal}</p>
                    </div>
                  )}
                  {data.priority && (
                    <div>
                      <p className="text-[11px] text-[#999] mb-0.5">Priority</p>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        data.priority === 'CRITICAL' ? 'bg-red-50 text-red-700 border border-red-100' :
                        data.priority === 'HIGH'     ? 'bg-orange-50 text-orange-700 border border-orange-100' :
                        data.priority === 'MEDIUM'   ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        'bg-[#F5F1EB] text-[#666] border border-black/6'
                      }`}>{data.priority}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-black/6 bg-white shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 text-[13px] font-bold bg-[#1A1A1A] text-white rounded-[8px] hover:bg-[#333] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
