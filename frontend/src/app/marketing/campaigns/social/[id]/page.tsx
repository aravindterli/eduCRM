'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, RefreshCw, Loader2, Globe, Facebook, Instagram,
  Linkedin, ExternalLink, HelpCircle, Heart, MessageCircle, Share2, Eye, Compass, Info
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';

interface PlatformAnalytics {
  id: string;
  platform: string;
  reach: number;
  impressions: number;
  reactions: number;
  reactionsBreakdown: Record<string, number> | null;
  comments: number;
  shares: number;
  clicks: number;
  saves: number;
  videoViews: number;
  engagementRate: number;
  syncedAt: string;
}

interface SocialCampaignDetail {
  campaign: {
    name: string;
    status: string;
    socialPlatforms: string[];
    socialPostIds: Record<string, string>;
    socialContent: {
      text: string;
      imageUrl?: string;
      linkUrl?: string;
    };
    startedAt: string | null;
  };
  analytics: PlatformAnalytics[];
}

export default function SocialCampaignResultsPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [data, setData] = React.useState<SocialCampaignDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [syncing, setSyncing] = React.useState(false);
  const [error, setError] = React.useState('');
  const [activeTab, setActiveTab] = React.useState('');
  const [mounted, setMounted] = React.useState(false);

  const fetchAnalytics = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await API.get(`/marketing/social/${id}/analytics`);
      setData(res.data);
      
      // Default to first available platform in the campaign
      const platforms = res.data.campaign?.socialPlatforms || [];
      if (platforms.length > 0 && !activeTab) {
        setActiveTab(platforms[0]);
      }
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch social analytics records.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  React.useEffect(() => {
    setMounted(true);
    fetchAnalytics();
  }, [id]);

  const handleSync = async () => {
    setSyncing(true);
    setError('');
    try {
      await API.post(`/marketing/social/${id}/analytics/sync`);
      await fetchAnalytics(false); // Reload data silently after sync
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Sync failed. Note that Meta/LinkedIn APIs require verified profiles and minimum 2 hours delay.');
    } finally {
      setSyncing(false);
    }
  };

  if (!mounted) return null;

  const campaign = data?.campaign;
  const analyticsList = data?.analytics || [];
  const selectedAnalytics = analyticsList.find(a => a.platform === activeTab);
  
  // Platform link builder
  const getPostUrl = (platform: string, postId: string) => {
    if (!postId) return '#';
    switch (platform) {
      case 'FACEBOOK':
        return `https://facebook.com/${postId}`;
      case 'INSTAGRAM':
        return `https://instagram.com/p/${postId}`;
      case 'LINKEDIN':
        // If URN, extract the ID
        const urnMatch = postId.match(/urn:li:share:(\d+)/) || postId.match(/urn:li:ugcPost:(\d+)/);
        const actualId = urnMatch ? urnMatch[1] : postId;
        return `https://linkedin.com/feed/update/${actualId}`;
      default:
        return '#';
    }
  };

  // Reactions calculation helpers
  const reactionsBreakdownMap = selectedAnalytics?.reactionsBreakdown || {};
  const totalReactions = selectedAnalytics?.reactions || 0;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Navigation */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => router.push('/marketing?tab=campaigns')}
            className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Campaigns
          </button>
          
          {campaign && (
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-1.5 text-xs text-white bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 px-4 py-2 rounded-[8px] font-bold transition-all shadow-sm"
            >
              {syncing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={12} />}
              {syncing ? 'Syncing Stats...' : 'Refresh Analytics'}
            </button>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2.5 text-[12px] text-red-600 bg-red-50 border border-red-100 rounded-[10px] p-4 mb-6 shadow-sm">
            <Info size={15} className="shrink-0" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-[#BBB]">
            <Loader2 size={32} className="animate-spin mb-3 text-pink-600" />
            <p className="text-[13px] font-medium">Loading post insights dashboard...</p>
          </div>
        ) : !data || !campaign ? (
          <div className="text-center py-20 text-[#BBB]">
            <Globe size={32} className="mx-auto mb-2 opacity-30" />
            Social campaign information not available.
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Header info card */}
            <div className="bg-white border border-black/6 rounded-[20px] p-6 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="bg-pink-50 border border-pink-100 text-pink-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {campaign.status}
                  </span>
                  <p className="text-[10px] text-[#888] font-bold uppercase tracking-wider">Social Feed Campaign</p>
                </div>
                <h1 className="text-xl font-bold text-[#1A1A1A] mt-2">{campaign.name}</h1>
                <p className="text-xs text-[#666] mt-1 line-clamp-2 max-w-xl">{campaign.socialContent?.text}</p>
              </div>
              
              {campaign.startedAt && (
                <div className="text-left md:text-right text-[11px] font-bold text-[#888]">
                  <p className="uppercase tracking-wider">Published on</p>
                  <p className="text-[13px] text-[#1A1A1A] font-extrabold mt-1">{new Date(campaign.startedAt).toLocaleString()}</p>
                </div>
              )}
            </div>

            {/* Platform tab selector */}
            <div className="flex gap-1 bg-[#F5F1EB] rounded-[12px] p-1 w-fit border border-black/5">
              {campaign.socialPlatforms.map(plat => {
                const isActive = activeTab === plat;
                return (
                  <button
                    key={plat}
                    onClick={() => setActiveTab(plat)}
                    className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-[10px] text-[12px] font-bold transition-all ${
                      isActive
                        ? 'bg-white text-[#1A1A1A] shadow-sm'
                        : 'text-[#888] hover:text-[#1A1A1A]'
                    }`}
                  >
                    {plat === 'FACEBOOK' && <Facebook size={13} className="text-[#1877F2]" />}
                    {plat === 'INSTAGRAM' && <Instagram size={13} className="text-[#E1306C]" />}
                    {plat === 'LINKEDIN' && <Linkedin size={13} className="text-[#0A66C2]" />}
                    {plat.charAt(0) + plat.slice(1).toLowerCase()}
                  </button>
                );
              })}
            </div>

            {/* Selected Platform Metrics dashboard */}
            {!selectedAnalytics ? (
              <div className="bg-white border border-black/6 rounded-[20px] p-10 shadow-sm text-center">
                <Globe size={40} className="mx-auto mb-4 text-[#D1D1D1] animate-pulse" />
                <h3 className="text-sm font-bold text-[#1A1A1A]">No Analytics Data Synced</h3>
                <p className="text-xs text-[#888] mt-2 max-w-md mx-auto leading-relaxed">
                  Platform APIs enforce a minimum 2-hour latency buffer before insights are published. Click the <strong>Refresh Analytics</strong> button above to pull the latest stats.
                </p>
                <div className="mt-6">
                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    className="inline-flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#333] disabled:opacity-50 text-white text-xs font-bold px-5 py-2.5 rounded-[8px] transition-all shadow-sm"
                  >
                    {syncing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={12} />}
                    Sync Platform Data Now
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* KPI Metrics Dashboard Row */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
                    <div className="flex justify-between items-center text-[#888]">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Reach</span>
                      <Eye size={14} />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1A1A1A]">
                      {selectedAnalytics.reach.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-[#888]">Unique post viewers</p>
                  </div>

                  <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
                    <div className="flex justify-between items-center text-[#888]">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Impressions</span>
                      <Compass size={14} />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1A1A1A]">
                      {selectedAnalytics.impressions.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-[#888]">Total times seen on feed</p>
                  </div>

                  <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
                    <div className="flex justify-between items-center text-[#888]">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Reactions</span>
                      <Heart size={14} className="text-red-500" />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1A1A1A]">
                      {selectedAnalytics.reactions.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-[#888]">Likes & emotions</p>
                  </div>

                  <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2">
                    <div className="flex justify-between items-center text-[#888]">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Comments</span>
                      <MessageCircle size={14} className="text-blue-500" />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1A1A1A]">
                      {selectedAnalytics.comments.toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-[#888]">Direct responses</p>
                  </div>

                  <div className="bg-white border border-black/6 rounded-[16px] p-5 space-y-2 col-span-2 lg:col-span-1">
                    <div className="flex justify-between items-center text-[#888]">
                      <span className="text-[10px] font-bold uppercase tracking-wider">Shares / Saves</span>
                      <Share2 size={14} className="text-purple-500" />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1A1A1A]">
                      {(selectedAnalytics.shares + selectedAnalytics.saves).toLocaleString('en-IN')}
                    </p>
                    <p className="text-[9px] text-[#888]">Forwarded / bookmarked</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Engagement Benchmark & Platform links */}
                  <div className="bg-white border border-black/6 rounded-[20px] p-5 shadow-sm space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                      <p className="text-xs font-bold text-[#888] uppercase tracking-wider">Engagement Rating</p>
                      
                      <div className="flex items-center gap-3">
                        <div className="text-3xl font-black text-[#1A1A1A]">
                          {Number(selectedAnalytics.engagementRate).toFixed(2)}%
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          Number(selectedAnalytics.engagementRate) >= 1.5
                            ? 'text-emerald-700 bg-emerald-50 border border-emerald-100'
                            : 'text-amber-700 bg-amber-50 border border-amber-100'
                        }`}>
                          {Number(selectedAnalytics.engagementRate) >= 1.5 ? '🟢 Above Benchmark' : '🟡 Below Average'}
                        </span>
                      </div>

                      <div className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-4 text-[11px] text-[#666] leading-relaxed">
                        Engagement Rate calculates standard interactions (Reactions + Comments + Shares + Saves + Clicks) divided by total unique Reach. The target benchmark for branding pages is <strong>1.50%</strong>.
                      </div>
                    </div>

                    {/* Platform Post Redirection Link */}
                    {campaign.socialPostIds?.[activeTab] && (
                      <a
                        href={getPostUrl(activeTab, campaign.socialPostIds[activeTab])}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 w-full border border-black/8 hover:border-black/20 bg-[#F9F7F4] hover:bg-white text-xs font-bold text-[#1A1A1A] py-3 rounded-[8px] transition-all"
                      >
                        <ExternalLink size={13} />
                        View Live Post on {activeTab.charAt(0) + activeTab.slice(1).toLowerCase()}
                      </a>
                    )}
                  </div>

                  {/* Right Column: Detailed Breakdown (Reactions or other properties) */}
                  <div className="bg-white border border-black/6 rounded-[20px] p-5 shadow-sm lg:col-span-2">
                    <div className="flex items-center justify-between mb-4 border-b border-black/5 pb-2">
                      <p className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wider">Interaction breakdown</p>
                      <span className="text-[11px] font-bold text-[#888]">{totalReactions} total reactions</span>
                    </div>

                    {activeTab === 'FACEBOOK' && Object.keys(reactionsBreakdownMap).length > 0 ? (
                      <div className="space-y-3.5">
                        {Object.entries(reactionsBreakdownMap).map(([type, count]) => {
                          const percentage = totalReactions > 0 ? Math.round((count / totalReactions) * 100) : 0;
                          return (
                            <div key={type} className="text-xs">
                              <div className="flex justify-between font-bold text-[#555] mb-1 capitalize">
                                <span>{type.toLowerCase()}</span>
                                <span>{count} ({percentage}%)</span>
                              </div>
                              <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-pink-500 rounded-full"
                                  style={{
                                    width: `${percentage}%`,
                                    backgroundColor:
                                      type === 'LIKE' ? '#1877F2' :
                                      type === 'LOVE' ? '#E1306C' :
                                      type === 'WOW' ? '#F59E0B' :
                                      '#888'
                                  }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="space-y-5">
                        <div className="flex justify-between items-center text-xs border-b border-black/4 pb-3">
                          <span className="text-[#666] font-semibold">Post Clicks</span>
                          <span className="font-bold text-[#1A1A1A]">{selectedAnalytics.clicks}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs border-b border-black/4 pb-3">
                          <span className="text-[#666] font-semibold">Bookmarks / Saves</span>
                          <span className="font-bold text-[#1A1A1A]">{selectedAnalytics.saves}</span>
                        </div>
                        <div className="flex justify-between items-center text-xs border-b border-black/4 pb-3">
                          <span className="text-[#666] font-semibold">Video Views</span>
                          <span className="font-bold text-[#1A1A1A]">{selectedAnalytics.videoViews || '—'}</span>
                        </div>
                        <p className="text-[10px] text-[#BBB] mt-3">
                          * Detailed emotional breakdowns (like, love, wow, sad) are uniquely available on Facebook. Instagram and LinkedIn supply total counters only.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Sync Stamp */}
                <div className="bg-white border border-black/6 rounded-[16px] p-4.5 flex flex-col sm:flex-row justify-between items-center gap-3">
                  <div className="flex items-center gap-2 text-[11px] text-[#888] font-bold">
                    <ClockIcon size={14} />
                    <span>LAST SYNCED: {new Date(selectedAnalytics.syncedAt).toLocaleString()}</span>
                    <span>•</span>
                    <span>NEXT AUTO-SYNC: IN 6 HOURS</span>
                  </div>
                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    className="flex items-center gap-1.5 text-xs text-[#1A1A1A] hover:text-pink-600 bg-[#F9F7F4] border border-black/8 hover:border-pink-200 px-4 py-2 rounded-[8px] font-bold transition-all disabled:opacity-50"
                  >
                    {syncing ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={11} />}
                    Sync Now
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function ClockIcon({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
