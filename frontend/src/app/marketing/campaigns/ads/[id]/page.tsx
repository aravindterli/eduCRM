'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  ArrowLeft, Loader2, RefreshCw, Play, Pause, BarChart3, TrendingUp,
  DollarSign, Users, Target, MousePointer, Eye, Zap, Globe, Edit3,
  Facebook, Linkedin, BarChart2, CheckCircle, AlertCircle, Clock,
  XCircle, Calendar, Tag, Megaphone, Send, X,
  Plus
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const PLATFORM_META: Record<string, { label: string; color: string; icon: any }> = {
  META: { label: 'Meta Ads', color: '#1877F2', icon: Facebook },
  GOOGLE: { label: 'Google Ads', color: '#EA4335', icon: BarChart2 },
  LINKEDIN: { label: 'LinkedIn Ads', color: '#0A66C2', icon: Linkedin },
};

const OBJECTIVE_LABELS: Record<string, string> = {
  LEAD_GEN: 'Lead Generation',
  CONVERSIONS: 'Conversions',
  TRAFFIC: 'Website Traffic',
  AWARENESS: 'Brand Awareness',
  ENGAGEMENT: 'Engagement',
  APP_INSTALLS: 'App Installs',
};

const STATUS_STYLE: Record<string, string> = {
  DRAFT: 'bg-gray-50 text-gray-600 border-gray-200',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  PAUSED: 'bg-amber-50 text-amber-700 border-amber-100',
  COMPLETED: 'bg-blue-50 text-blue-700 border-blue-100',
  FAILED: 'bg-red-50 text-red-600 border-red-100',
  UNDER_REVIEW: 'bg-violet-50 text-violet-700 border-violet-100',
};

const STATUS_ICON: Record<string, any> = {
  DRAFT: Clock,
  ACTIVE: CheckCircle,
  PAUSED: Pause,
  COMPLETED: CheckCircle,
  FAILED: XCircle,
  UNDER_REVIEW: AlertCircle,
};

function MetricCard({ label, value, sub, icon: Icon, color, prefix }: {
  label: string; value: string | number; sub?: string; icon: any; color: string; prefix?: string;
}) {
  return (
    <div className="bg-white border border-black/6 rounded-[16px] p-5 hover:shadow-md transition-all duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-[10px] flex items-center justify-center" style={{ background: color + '18' }}>
          <Icon size={18} style={{ color }} />
        </div>
        {sub && <span className="text-[10px] font-bold text-[#CCC]">{sub}</span>}
      </div>
      <p className="text-[22px] font-black text-[#1A1A1A] tracking-tight leading-none">
        {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}
      </p>
      <p className="text-[11px] text-[#888] mt-1 font-medium">{label}</p>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-black/4 last:border-0">
      <span className="text-[12px] text-[#888] font-semibold">{label}</span>
      <span className="text-[12px] font-bold text-[#1A1A1A]">{value}</span>
    </div>
  );
}

function TagBadge({ value }: { value: string }) {
  return (
    <span className="inline-flex items-center gap-1 bg-violet-50 border border-violet-200 text-violet-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
      {value}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdCampaignDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [campaign, setCampaign] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [syncing, setSyncing] = React.useState(false);
  const [actioning, setActioning] = React.useState(false);
  const [actionMsg, setActionMsg] = React.useState('');
  const [actionMsgType, setActionMsgType] = React.useState<'success' | 'error' | ''>('');

  const fetchCampaign = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/ads/${id}`);
      setCampaign(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load campaign');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (id) fetchCampaign();
  }, [id]);

  const handleSync = async () => {
    setSyncing(true);
    setActionMsg('');
    setActionMsgType('');
    try {
      const res = await API.post(`/ads/${id}/sync`);
      setCampaign(res.data);
      setActionMsg('Metrics synced successfully!');
      setActionMsgType('success');
    } catch (err: any) {
      setActionMsg(err?.response?.data?.message || 'Sync failed. Check platform credentials.');
      setActionMsgType('error');
    } finally {
      setSyncing(false);
      setTimeout(() => {
        setActionMsg('');
        setActionMsgType('');
      }, 4000);
    }
  };

  const handlePush = async () => {
    setActioning(true);
    setActionMsg('');
    setActionMsgType('');
    try {
      const res = await API.post(`/ads/${id}/push`);
      setCampaign(res.data);
      if (res.data.externalCampaignId?.includes('mock')) {
        setActionMsg('Campaign simulated live locally! (Using test-access token on a real account)');
        setActionMsgType('success');
      } else {
        setActionMsg('Campaign pushed live successfully!');
        setActionMsgType('success');
      }
    } catch (err: any) {
      setActionMsg(err?.response?.data?.message || 'Push failed. Check platform credentials.');
      setActionMsgType('error');
    } finally {
      setActioning(false);
      setTimeout(() => {
        setActionMsg('');
        setActionMsgType('');
      }, 5000);
    }
  };

  const handlePause = async () => {
    setActioning(true);
    setActionMsg('');
    setActionMsgType('');
    try {
      const res = await API.post(`/ads/${id}/pause`);
      setCampaign(res.data);
      setActionMsg('Campaign paused.');
      setActionMsgType('success');
    } catch (err: any) {
      setActionMsg(err?.response?.data?.message || 'Pause failed.');
      setActionMsgType('error');
    } finally {
      setActioning(false);
      setTimeout(() => {
        setActionMsg('');
        setActionMsgType('');
      }, 4000);
    }
  };

  const handleResume = async () => {
    setActioning(true);
    setActionMsg('');
    setActionMsgType('');
    try {
      const res = await API.post(`/ads/${id}/resume`);
      setCampaign(res.data);
      setActionMsg('Campaign resumed live!');
      setActionMsgType('success');
    } catch (err: any) {
      setActionMsg(err?.response?.data?.message || 'Resume failed.');
      setActionMsgType('error');
    } finally {
      setActioning(false);
      setTimeout(() => {
        setActionMsg('');
        setActionMsgType('');
      }, 4000);
    }
  };



  // Variant Modal State
  const [showVariantModal, setShowVariantModal] = React.useState(false);
  const [newHeadline, setNewHeadline] = React.useState('');
  const [newPrimaryText, setNewPrimaryText] = React.useState('');
  const [newAdDescription, setNewAdDescription] = React.useState('');
  const [newImageUrl, setNewImageUrl] = React.useState('');
  const [newDestinationUrl, setNewDestinationUrl] = React.useState('');
  const [newCtaButton, setNewCtaButton] = React.useState('LEARN_MORE');
  const [variantSubmitting, setVariantSubmitting] = React.useState(false);
  const [variantError, setVariantError] = React.useState('');

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeadline.trim() || !newDestinationUrl.trim()) {
      return setVariantError('Headline and Destination URL are required');
    }
    setVariantSubmitting(true);
    setVariantError('');
    try {
      const payload = {
        headline: newHeadline,
        primaryText: newPrimaryText,
        description: newAdDescription,
        imageUrl: newImageUrl,
        destinationUrl: newDestinationUrl,
        ctaButton: newCtaButton,
      };
      const res = await API.post(`/ads/${id}/variants`, payload);
      setCampaign(res.data);
      setShowVariantModal(false);
      // Reset form
      setNewHeadline('');
      setNewPrimaryText('');
      setNewAdDescription('');
      setNewImageUrl('');
      setNewDestinationUrl('');
      setNewCtaButton('LEARN_MORE');
      setActionMsg('New ad variant pushed successfully!');
    } catch (err: any) {
      setVariantError(err?.response?.data?.message || 'Failed to push variant');
    } finally {
      setVariantSubmitting(false);
      setTimeout(() => setActionMsg(''), 5000);
    }
  };


  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh] gap-3 text-[#888]">
          <Loader2 size={20} className="animate-spin text-violet-600" />
          <span className="text-[13px] font-semibold">Loading campaign...</span>
        </div>
      </MainLayout>
    );
  }

  if (error || !campaign) {
    return (
      <MainLayout>
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <AlertCircle size={32} className="text-red-400 mx-auto mb-3" />
          <p className="text-[15px] font-bold text-[#1A1A1A]">Campaign not found</p>
          <p className="text-[13px] text-[#888] mt-1">{error}</p>
          <button onClick={() => router.push('/marketing?tab=campaigns')}
            className="mt-5 px-5 py-2.5 bg-[#1A1A1A] text-white rounded-[10px] text-[13px] font-bold hover:bg-[#333] transition-colors">
            Back to Campaigns
          </button>
        </div>
      </MainLayout>
    );
  }

  const platform = PLATFORM_META[campaign.platform] || { label: campaign.platform, color: '#888', icon: Globe };
  const PlatformIcon = platform.icon;
  const StatusIcon = STATUS_ICON[campaign.status] || Clock;
  const creative = campaign.adCreative || {};
  const targeting = campaign.targeting || {};

  const ctrDisplay = campaign.ctr > 0 ? campaign.ctr.toFixed(2) + '%' : '—';
  const cpcDisplay = campaign.cpc > 0 ? '₹' + campaign.cpc.toFixed(2) : '—';
  const cplDisplay = campaign.cpl > 0 ? '₹' + campaign.cpl.toFixed(2) : '—';
  const roasDisplay = campaign.roas > 0 ? campaign.roas.toFixed(2) + 'x' : '—';
  const spendDisplay = '₹' + (campaign.spend || 0).toLocaleString('en-IN');
  const budgetDisplay = '₹' + Number(campaign.budgetAmount || 0).toLocaleString('en-IN') + ' / ' + (campaign.budgetType === 'DAILY' ? 'day' : 'total');

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">

        {/* Back */}
        <button onClick={() => router.push('/marketing?tab=campaigns')}
          className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] transition-colors group">
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Campaigns
        </button>

        {/* Header */}
        <div className="bg-white border border-black/6 rounded-[20px] p-6">
          <div className="flex flex-col md:flex-row md:items-start gap-4 justify-between">
            <div className="flex items-start gap-4">
              {/* Platform Icon */}
              <div className="w-14 h-14 rounded-[16px] flex items-center justify-center shrink-0"
                style={{ background: platform.color + '18' }}>
                <PlatformIcon size={24} style={{ color: platform.color }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-[20px] font-extrabold text-[#1A1A1A]">{campaign.name}</h1>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${STATUS_STYLE[campaign.status] || STATUS_STYLE.DRAFT}`}>
                    <StatusIcon size={9} className="inline mr-1" />
                    {campaign.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[12px] text-[#888] font-semibold">{platform.label}</span>
                  <span className="text-[#DDD]">•</span>
                  <span className="text-[12px] text-[#888] font-semibold">{OBJECTIVE_LABELS[campaign.objective] || campaign.objective}</span>
                  <span className="text-[#DDD]">•</span>
                  <span className="text-[12px] text-[#888]">{budgetDisplay}</span>
                </div>
                {campaign.description && (
                  <p className="text-[12px] text-[#888] mt-2 max-w-lg">{campaign.description}</p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {campaign.status === 'DRAFT' && (
                <button onClick={handlePush} disabled={actioning}
                  className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-[12px] font-bold rounded-[10px] transition-all disabled:opacity-50 shadow-lg shadow-violet-200">
                  {actioning ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  Push Live
                </button>
              )}
              {campaign.status === 'PAUSED' && (
                <button onClick={handleResume} disabled={actioning}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold rounded-[10px] transition-all disabled:opacity-50">
                  {actioning ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                  Resume
                </button>
              )}
              {campaign.status === 'ACTIVE' && (
                <button onClick={handlePause} disabled={actioning}
                  className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-[12px] font-bold rounded-[10px] transition-all disabled:opacity-50">
                  {actioning ? <Loader2 size={13} className="animate-spin" /> : <Pause size={13} />}
                  Pause
                </button>
              )}
              {campaign.externalCampaignId && (
                <button onClick={handleSync} disabled={syncing}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#F5F1EB] hover:bg-[#EDE8DF] text-[#555] text-[12px] font-bold rounded-[10px] border border-black/8 transition-all disabled:opacity-50">
                  {syncing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                  Sync Metrics
                </button>
              )}
            </div>
          </div>

          {/* Action Feedback */}
          {actionMsg && (
            <div className={`mt-4 flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-[12px] font-semibold ${actionMsgType === 'error'
                ? 'bg-red-50 text-red-700 border border-red-100'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
              }`}>
              {actionMsgType === 'error' ? <AlertCircle size={14} /> : <CheckCircle size={14} />}
              {actionMsg}
            </div>
          )}

          {/* External ID */}
          {campaign.externalCampaignId && (
            <div className="mt-4 flex items-center gap-2 text-[11px] text-[#999]">
              <Globe size={11} />
              <span>Platform Campaign ID: <span className="font-mono font-bold">{campaign.externalCampaignId}</span></span>
              {campaign.pushedAt && (
                <span className="ml-2">• Pushed: {new Date(campaign.pushedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              )}
            </div>
          )}
        </div>

        {/* Metrics Grid */}
        <div>
          <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-3">Performance Metrics</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard label="Impressions" value={campaign.impressions || 0} icon={Eye} color="#6366F1" />
            <MetricCard label="Reach" value={campaign.reach || 0} icon={Users} color="#0EA5E9" />
            <MetricCard label="Clicks" value={campaign.clicks || 0} icon={MousePointer} color="#8B5CF6" />
            <MetricCard label="Leads" value={campaign.leads || 0} icon={Target} color="#059669" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <MetricCard label="Total Spend" value={spendDisplay} icon={DollarSign} color="#F59E0B" prefix="" />
            <MetricCard label="Click-Through Rate" value={ctrDisplay} icon={TrendingUp} color="#10B981" prefix="" />
            <MetricCard label="Cost Per Click" value={cpcDisplay} icon={BarChart3} color="#EC4899" prefix="" />
            <MetricCard label="Cost Per Lead" value={cplDisplay} icon={Zap} color="#EF4444" prefix="" />
          </div>
          {campaign.conversions > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <MetricCard label="Conversions" value={campaign.conversions || 0} icon={CheckCircle} color="#10B981" />
              <MetricCard label="ROAS" value={roasDisplay} icon={TrendingUp} color="#6366F1" prefix="" />
              <MetricCard label="Frequency" value={campaign.frequency?.toFixed(1) || '—'} icon={RefreshCw} color="#F59E0B" prefix="" />
            </div>
          )}
        </div>

        {/* Budget Progress */}
        {campaign.budgetAmount > 0 && campaign.spend > 0 && (
          <div className="bg-white border border-black/6 rounded-[16px] p-5">
            <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-4">Budget Utilisation</p>
            <div className="flex justify-between text-[12px] font-bold text-[#555] mb-2">
              <span>Spent: ₹{Number(campaign.spend).toLocaleString('en-IN')}</span>
              <span>Budget: {budgetDisplay}</span>
            </div>
            <div className="h-3 bg-[#F5F1EB] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${Math.min(((campaign.spend || 0) / (campaign.budgetAmount || 1)) * 100, 100)}%`,
                  background: 'linear-gradient(90deg, #8B5CF6, #6366F1)',
                }}
              />
            </div>
            <p className="text-[10px] text-[#BBB] mt-1.5 text-right">
              {Math.min(Math.round(((campaign.spend || 0) / (campaign.budgetAmount || 1)) * 100), 100)}% of budget used
            </p>
          </div>
        )}

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Campaign Info */}
          <div className="bg-white border border-black/6 rounded-[16px] p-5">
            <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-4">Campaign Details</p>
            <div className="space-y-0">
              <InfoRow label="Platform" value={platform.label} />
              <InfoRow label="Objective" value={OBJECTIVE_LABELS[campaign.objective] || campaign.objective} />
              <InfoRow label="Status" value={<span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_STYLE[campaign.status]}`}>{campaign.status}</span>} />
              <InfoRow label="Budget Type" value={campaign.budgetType === 'DAILY' ? 'Daily' : 'Lifetime'} />
              <InfoRow label="Budget" value={budgetDisplay} />
              <InfoRow label="Currency" value={campaign.currency || 'INR'} />
              <InfoRow label="Start Date" value={campaign.startDate ? new Date(campaign.startDate).toLocaleDateString('en-IN') : '—'} />
              <InfoRow label="End Date" value={campaign.endDate ? new Date(campaign.endDate).toLocaleDateString('en-IN') : '—'} />
              <InfoRow label="Created" value={new Date(campaign.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} />
              {campaign.lastSyncedAt && (
                <InfoRow label="Last Synced" value={new Date(campaign.lastSyncedAt).toLocaleString('en-IN')} />
              )}
            </div>
          </div>

          {/* Targeting Summary */}
          <div className="bg-white border border-black/6 rounded-[16px] p-5">
            <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-4">Audience Targeting</p>
            <div className="space-y-0">
              <InfoRow label="Age Range" value={`${targeting.ageMin || 18}–${targeting.ageMax || 65}`} />
              <InfoRow label="Gender" value={targeting.genders?.length ? targeting.genders.join(', ') : 'All'} />
              <InfoRow label="Locations" value={
                targeting.locations?.length
                  ? <div className="flex flex-wrap gap-1 justify-end">{targeting.locations.slice(0, 3).map((l: string) => <TagBadge key={l} value={l} />)}{targeting.locations.length > 3 && <span className="text-[10px] text-[#999]">+{targeting.locations.length - 3}</span>}</div>
                  : 'All locations'
              } />
              <InfoRow label="Interests" value={targeting.interests?.length ? `${targeting.interests.length} interest${targeting.interests.length > 1 ? 's' : ''}` : 'None set'} />
              {targeting.keywords?.length > 0 && (
                <InfoRow label="Keywords" value={`${targeting.keywords.length} keywords`} />
              )}
            </div>
          </div>
        </div>

        {/* Ad Creative Section */}
        {campaign.status !== 'DRAFT' && (
          <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-6">
            <div className="flex items-center justify-between border-b border-black/6 pb-4">
              <div>
                <p className="text-[11px] font-black text-[#888] uppercase tracking-wider">Ad Creatives</p>
                <p className="text-[12px] text-[#888]">Variants running in this ad set (A/B testing)</p>
              </div>
              {campaign.platform === 'META' && (
                <button
                  onClick={() => {
                    setNewDestinationUrl(Array.isArray(campaign.adCreative) ? campaign.adCreative[0]?.destinationUrl || '' : campaign.adCreative?.destinationUrl || '');
                    setShowVariantModal(true);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-[11px] font-bold rounded-[8px] transition-colors"
                >
                  <Plus size={11} /> Add Variant
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(Array.isArray(campaign.adCreative) ? campaign.adCreative : [campaign.adCreative || {}]).map((c: any, index: number) => (
                <div key={index} className="border border-black/8 rounded-[12px] p-4 flex gap-4 items-start bg-[#F9F7F4]/50">
                  {/* Visual Preview */}
                  <div className="w-28 shrink-0 border border-black/10 rounded-[8px] overflow-hidden bg-white shadow-sm">
                    {c.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.imageUrl} alt="Ad Visual" className="w-full object-cover h-20"
                        onError={(e) => { (e.target as any).style.display = 'none'; }} />
                    ) : (
                      <div className="w-full h-20 flex items-center justify-center bg-gray-50 text-[#BBB]">
                        <PlatformIcon size={18} className="opacity-40" />
                      </div>
                    )}
                    <div className="p-1.5 text-[9px] bg-white border-t border-black/6">
                      <p className="font-bold text-[#1A1A1A] truncate">{c.headline || 'Ad Variant'}</p>
                      <p className="text-[#888] truncate">{c.destinationUrl || 'yourdomain.com'}</p>
                    </div>
                  </div>

                  {/* Creative copy & details */}
                  <div className="flex-1 space-y-2 text-[11px]">
                    <div>
                      <span className="text-[9px] font-bold text-[#BBB] uppercase block">Ad Variant {index + 1}</span>
                      {c.externalAdId && (
                        <span className="text-[9px] font-semibold text-emerald-600">ID: {c.externalAdId}</span>
                      )}
                    </div>
                    {c.primaryText && (
                      <p className="text-[#555] line-clamp-2"><span className="font-bold text-[#1A1A1A]">Text:</span> {c.primaryText}</p>
                    )}
                    {c.description && (
                      <p className="text-[#888] line-clamp-1"><span className="font-bold text-[#555]">Desc:</span> {c.description}</p>
                    )}
                    <div className="flex items-center gap-2 pt-1.5 border-t border-black/6">
                      <span className="px-2 py-0.5 rounded-[4px] text-[9px] font-bold text-white uppercase"
                        style={{ background: platform.color }}>
                        {c.ctaButton?.replace('_', ' ') || 'LEARN MORE'}
                      </span>
                      {c.createdAt && (
                        <span className="text-[#CCC] text-[9px]">Added {new Date(c.createdAt).toLocaleDateString('en-IN')}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No metrics yet */}
        {!campaign.externalCampaignId && campaign.status === 'DRAFT' && (
          <div className="bg-[#F9F7F4] border border-black/6 rounded-[16px] p-8 text-center">
            <BarChart3 size={28} className="mx-auto mb-3 text-[#CCC]" />
            <p className="text-[14px] font-bold text-[#555]">No performance data yet</p>
            <p className="text-[12px] text-[#888] mt-1">
              Push this campaign live to start tracking impressions, clicks, leads, and spend in real time.
            </p>
            <button onClick={handlePush} disabled={actioning}
              className="mt-4 flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-bold rounded-[10px] mx-auto transition-all disabled:opacity-50">
              {actioning ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Push Campaign Live
            </button>
          </div>
        )}

      </div>

      {/* Add Variant Modal Overlay */}
      {showVariantModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] border border-black/10 w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-black/6 bg-[#F9F7F4] flex items-center justify-between">
              <p className="text-[13px] font-black text-[#1A1A1A] uppercase tracking-wider">Add Ad Creative Variant</p>
              <button onClick={() => setShowVariantModal(false)} className="text-[#888] hover:text-[#1A1A1A] transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleAddVariant} className="p-6 space-y-4">
              {variantError && (
                <div className="bg-red-50 border border-red-100 text-red-700 text-[12px] font-bold p-3 rounded-[10px] flex items-center gap-2">
                  <AlertCircle size={14} />
                  {variantError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">Headline *</label>
                <input value={newHeadline} onChange={e => setNewHeadline(e.target.value.slice(0, 40))}
                  placeholder="e.g. Try our MCA distance course" className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none" required />
                <p className="text-[9px] text-[#BBB] text-right">{newHeadline.length}/40</p>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">Primary Text / Caption</label>
                <textarea value={newPrimaryText} onChange={e => setNewPrimaryText(e.target.value)}
                  placeholder="The main body text of your ad variant" rows={2} className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none resize-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">Ad Description</label>
                <input value={newAdDescription} onChange={e => setNewAdDescription(e.target.value)}
                  placeholder="Subtitle text" className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">Image URL</label>
                <input value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)}
                  placeholder="https://..." className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">Destination URL *</label>
                <input value={newDestinationUrl} onChange={e => setNewDestinationUrl(e.target.value)}
                  placeholder="Landing page link" className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none" required />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#555]">CTA Button</label>
                <select value={newCtaButton} onChange={e => setNewCtaButton(e.target.value)}
                  className="w-full px-3 py-2 bg-[#F9F7F4] border border-black/8 rounded-[8px] text-[12px] outline-none">
                  {['LEARN_MORE', 'SIGN_UP', 'CONTACT_US', 'APPLY_NOW', 'GET_QUOTE', 'DOWNLOAD', 'BOOK_NOW'].map(cta => (
                    <option key={cta} value={cta}>{cta.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-black/6">
                <button type="button" onClick={() => setShowVariantModal(false)}
                  className="px-4 py-2 border border-black/8 text-[#555] rounded-[8px] text-[12px] font-bold hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={variantSubmitting}
                  className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-[8px] text-[12px] font-bold transition-colors disabled:opacity-50">
                  {variantSubmitting ? <Loader2 size={12} className="animate-spin" /> : null}
                  Push Variant Live
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

