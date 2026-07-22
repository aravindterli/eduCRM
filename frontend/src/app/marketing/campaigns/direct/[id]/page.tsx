'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Play, Pause, Loader2, BarChart3, CheckCircle2,
  XCircle, Clock, AlertCircle, RefreshCw, Send, Users, ShieldAlert
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';
import { io, Socket } from 'socket.io-client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CampaignAnalytics {
  campaignName: string;
  status: string;
  targeted: number;
  sent: number;
  failed: number;
  pending: number;
  delivered: number;
  opened: number;
  clicked: number;
  converted: number;
  total: number;
  deliveryRate: string;
}

export default function DirectCampaignMonitorPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [analytics, setAnalytics] = React.useState<CampaignAnalytics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [actionLoading, setActionLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [mounted, setMounted] = React.useState(false);
  const [socket, setSocket] = React.useState<Socket | null>(null);

  // Initial load
  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/marketing/direct/${id}/analytics`);
      setAnalytics(res.data);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch campaign metrics.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    setMounted(true);
    fetchStats();
  }, [id]);

  // Connect Socket.io for Real-time monitoring
  React.useEffect(() => {
    if (!id || !mounted) return;

    const token = localStorage.getItem('centracrm_token') || '';
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    
    const socketClient = io(socketUrl, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socketClient.on('connect', () => {
      console.log('[Direct Monitor] Socket.io Connected');
    });

    // Real-time progress update
    socketClient.on('campaign:progress', (data: { campaignId: string; sent: number; failed: number; pending: number; total: number }) => {
      if (data.campaignId !== id) return;
      setAnalytics(prev => {
        if (!prev) return null;
        return {
          ...prev,
          sent: data.sent,
          failed: data.failed,
          pending: data.pending,
          // Sync with progress counts
          deliveryRate: data.total > 0 ? (((data.sent) / data.total) * 100).toFixed(1) : '0'
        };
      });
    });

    // Real-time completion event
    socketClient.on('campaign:completed', (data: { campaignId: string; sent: number; failed: number }) => {
      if (data.campaignId !== id) return;
      setAnalytics(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: 'COMPLETED',
          sent: data.sent,
          failed: data.failed,
          pending: 0
        };
      });
    });

    // Real-time paused event
    socketClient.on('campaign:paused', (data: { campaignId: string }) => {
      if (data.campaignId !== id) return;
      setAnalytics(prev => {
        if (!prev) return null;
        return {
          ...prev,
          status: 'PAUSED'
        };
      });
    });

    setSocket(socketClient);

    return () => {
      socketClient.disconnect();
    };
  }, [id, mounted]);

  const handlePause = async () => {
    setActionLoading(true);
    try {
      await API.post(`/marketing/direct/${id}/pause`);
      // Update local status before socket fires
      setAnalytics(prev => prev ? { ...prev, status: 'PAUSED' } : null);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to pause campaign.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleResume = async () => {
    setActionLoading(true);
    try {
      await API.post(`/marketing/direct/${id}/execute`);
      setAnalytics(prev => prev ? { ...prev, status: 'IN_PROGRESS' } : null);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to resume campaign.');
    } finally {
      setActionLoading(false);
    }
  };

  if (!mounted) return null;

  const chartData = analytics ? [
    { name: 'Targeted', value: analytics.targeted, color: '#6366F1' },
    { name: 'Sent', value: analytics.sent, color: '#10B981' },
    { name: 'Delivered', value: analytics.delivered || analytics.sent, color: '#0EA5E9' }, // Fallback to sent if status not tracked fully
    { name: 'Opened', value: analytics.opened, color: '#EC4899' },
    { name: 'Clicked', value: analytics.clicked, color: '#F59E0B' },
    { name: 'Converted', value: analytics.converted, color: '#8B5CF6' }
  ] : [];

  const statusColors: Record<string, string> = {
    IN_PROGRESS: 'text-blue-600 bg-blue-50 border-blue-100',
    COMPLETED: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    PAUSED: 'text-amber-600 bg-amber-50 border-amber-100',
    DRAFT: 'text-gray-500 bg-gray-50 border-gray-100',
    SCHEDULED: 'text-violet-600 bg-violet-50 border-violet-100'
  };

  const totalDispatched = (analytics?.sent || 0) + (analytics?.failed || 0);
  const progressPercent = analytics && analytics.targeted > 0
    ? Math.min(Math.round((totalDispatched / analytics.targeted) * 100), 100)
    : 0;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push('/marketing?tab=campaigns')}
            className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Campaigns
          </button>
          <button
            onClick={fetchStats}
            className="flex items-center gap-1.5 text-xs text-[#555] hover:text-[#1A1A1A] bg-[#F5F1EB] px-3.5 py-2 rounded-[8px] font-semibold transition-colors"
          >
            <RefreshCw size={12} />
            Force Refresh
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-[12px] text-red-600 bg-red-50 border border-red-100 rounded-[8px] p-3.5 mb-6">
            <ShieldAlert size={15} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-[#BBB]">
            <Loader2 size={32} className="animate-spin mb-3 text-indigo-600" />
            <p className="text-[13px] font-medium">Fetching real-time metrics...</p>
          </div>
        ) : !analytics ? (
          <div className="text-center py-20 text-[#BBB]">
            <AlertCircle size={32} className="mx-auto mb-2 opacity-35" />
            Campaign monitor metrics not available.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Top overview widget */}
            <div className="bg-white border border-black/6 rounded-[20px] p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusColors[analytics.status] || 'text-gray-600 bg-gray-50'}`}>
                    {analytics.status.replace('_', ' ')}
                  </span>
                  <p className="text-[11px] text-[#888] font-bold">DIRECT CAMPAIGN MONITOR</p>
                </div>
                <h1 className="text-xl font-bold text-[#1A1A1A] mt-2">{analytics.campaignName}</h1>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 self-start md:self-auto">
                {analytics.status === 'IN_PROGRESS' && (
                  <button
                    onClick={handlePause}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-[8px] text-[13px] font-bold transition-all shadow-sm"
                  >
                    {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Pause size={14} />}
                    Pause Execution
                  </button>
                )}
                {(analytics.status === 'PAUSED' || analytics.status === 'DRAFT') && (
                  <button
                    onClick={handleResume}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-[8px] text-[13px] font-bold transition-all shadow-sm"
                  >
                    {actionLoading ? <Loader2 size={13} className="animate-spin" /> : <Play size={14} />}
                    Resume Campaign
                  </button>
                )}
              </div>
            </div>

            {/* Live Progress Bar (IN_PROGRESS) */}
            {analytics.status === 'IN_PROGRESS' && (
              <div className="bg-white border border-black/6 rounded-[20px] p-6 shadow-sm space-y-3">
                <div className="flex justify-between items-center text-xs font-bold text-[#1A1A1A]">
                  <span className="flex items-center gap-1.5"><Loader2 size={12} className="animate-spin text-indigo-600" /> Dispatching Messages...</span>
                  <span>{progressPercent}% Complete</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-[10px] text-[#888] font-bold uppercase tracking-wider text-right">
                  {totalDispatched.toLocaleString('en-IN')} / {analytics.targeted.toLocaleString('en-IN')} leads processed
                </p>
              </div>
            )}

            {/* KPI Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-3">
                <div className="w-9 h-9 rounded-[8px] bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <Users size={16} />
                </div>
                <div>
                  <p className="text-[20px] font-extrabold text-[#1A1A1A]">{analytics.targeted.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-[#888] font-semibold mt-0.5">Total Targeted Leads</p>
                </div>
              </div>

              <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-3">
                <div className="w-9 h-9 rounded-[8px] bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 size={16} />
                </div>
                <div>
                  <p className="text-[20px] font-extrabold text-[#1A1A1A]">{analytics.sent.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-[#888] font-semibold mt-0.5">Successful Dispatches</p>
                </div>
              </div>

              <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-3">
                <div className="w-9 h-9 rounded-[8px] bg-red-50 flex items-center justify-center text-red-600">
                  <XCircle size={16} />
                </div>
                <div>
                  <p className="text-[20px] font-extrabold text-[#1A1A1A]">{analytics.failed.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-[#888] font-semibold mt-0.5">Failed Deliveries</p>
                </div>
              </div>

              <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-3">
                <div className="w-9 h-9 rounded-[8px] bg-sky-50 flex items-center justify-center text-sky-600">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-[20px] font-extrabold text-[#1A1A1A]">{analytics.pending.toLocaleString('en-IN')}</p>
                  <p className="text-[11px] text-[#888] font-semibold mt-0.5">Remaining Pending</p>
                </div>
              </div>
            </div>

            {/* Funnel chart and details section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Funnel Chart Card */}
              <div className="bg-white border border-black/6 rounded-[20px] p-5 shadow-sm lg:col-span-2">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 size={16} className="text-[#888]" />
                  <p className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider">Campaign Funnel Statistics</p>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F1F1" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fontWeight: 'bold' }} stroke="#888" />
                      <YAxis tick={{ fontSize: 11 }} stroke="#888" />
                      <Tooltip
                        contentStyle={{ background: '#FFF', borderRadius: '8px', border: '1px solid rgba(0,0,0,0.1)' }}
                        labelStyle={{ fontWeight: 'bold', fontSize: '12px' }}
                      />
                      <Bar dataKey="value" barSize={35} radius={[6, 6, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Delivery rates & conversions */}
              <div className="bg-white border border-black/6 rounded-[20px] p-5 shadow-sm flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-[#888] uppercase tracking-wider mb-4">Pipeline Metrics</p>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-black/5 pb-3">
                      <span className="text-xs text-[#555] font-semibold">Delivery Rate</span>
                      <span className="text-sm font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-[6px]">
                        {analytics.deliveryRate}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-black/5 pb-3">
                      <span className="text-xs text-[#555] font-semibold">Opened Messages</span>
                      <span className="text-xs font-extrabold text-[#1A1A1A]">
                        {analytics.opened} / {analytics.sent || 1} ({analytics.sent > 0 ? Math.round((analytics.opened / analytics.sent) * 100) : 0}%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-black/5 pb-3">
                      <span className="text-xs text-[#555] font-semibold">Clicks Recorded</span>
                      <span className="text-xs font-extrabold text-[#1A1A1A]">
                        {analytics.clicked}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pb-1">
                      <span className="text-xs text-[#555] font-semibold">Conversions (Admitted)</span>
                      <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-[6px]">
                        {analytics.converted} Leads
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#F9F7F4] rounded-[12px] p-4 text-[11px] text-[#666] leading-relaxed mt-6">
                  <p className="font-bold text-[#1A1A1A] mb-1">Delivered, Opened, & Clicked</p>
                  Tracking pixels are injected in Emails, and UTM redirects are embedded in WhatsApp/SMS links. Delays can occur due to platform webhook ingestion queues.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
