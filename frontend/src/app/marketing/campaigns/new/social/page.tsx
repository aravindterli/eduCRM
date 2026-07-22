'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Facebook, Instagram, Linkedin, ArrowLeft, ArrowRight, Check,
  Loader2, Globe, FileText, Image as ImageIcon, Link2, AlertCircle, Send, CheckCircle, Clock
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';

const steps = [
  { name: 'Target Platforms', description: 'Configure platforms and campaign basics' },
  { name: 'Create Post Content', description: 'Write caption, upload image and links' },
  { name: 'Launch Schedule', description: 'Set posting schedule' },
  { name: 'Review & Publish', description: 'Verify feed preview and push' }
];

export default function SocialCampaignBuilderPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(0);
  
  // Settings & Connector Configs
  const [connectorStatuses, setConnectorStatuses] = React.useState<Record<string, any>>({});
  const [loadingStatuses, setLoadingStatuses] = React.useState(true);
  
  // Form State
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [tags, setTags] = React.useState('');
  const [selectedPlatforms, setSelectedPlatforms] = React.useState<string[]>([]);
  const [socialMessage, setSocialMessage] = React.useState('');
  const [socialImageUrl, setSocialImageUrl] = React.useState('');
  const [socialLink, setSocialLink] = React.useState('');
  const [scheduleType, setScheduleType] = React.useState<'IMMEDIATE' | 'SCHEDULED'>('IMMEDIATE');
  const [scheduledAt, setScheduledAt] = React.useState('');
  
  // UX / Submission States
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [activePreviewTab, setActivePreviewTab] = React.useState<string>('');

  React.useEffect(() => {
    const fetchConnectorStatuses = async () => {
      try {
        setLoadingStatuses(true);
        const res = await API.get('/tenant/connectors/status');
        setConnectorStatuses(res.data.connectors || {});
      } catch (err) {
        console.error('Error fetching connector status:', err);
        setError('Failed to fetch connector status. Double-check settings integration.');
      } finally {
        setLoadingStatuses(false);
      }
    };
    fetchConnectorStatuses();
  }, []);

  // Sync initial preview tab when platforms selection changes
  React.useEffect(() => {
    if (selectedPlatforms.length > 0 && !selectedPlatforms.includes(activePreviewTab)) {
      setActivePreviewTab(selectedPlatforms[0]);
    }
  }, [selectedPlatforms, activePreviewTab]);

  const handleTogglePlatform = (platform: string, configured: boolean) => {
    if (!configured) return; // ignore click on unconfigured integration
    setError('');
    setSelectedPlatforms(prev =>
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
    );
  };

  const validateStep = () => {
    setError('');
    if (currentStep === 0) {
      if (!name.trim()) {
        setError('Campaign Name is required.');
        return false;
      }
      if (selectedPlatforms.length === 0) {
        setError('Please select at least one configured platform to publish to.');
        return false;
      }
    } else if (currentStep === 1) {
      if (!socialMessage.trim()) {
        setError('Post caption / content message is required.');
        return false;
      }
      if (selectedPlatforms.includes('INSTAGRAM') && !socialImageUrl.trim()) {
        setError('Instagram requires an image URL to post.');
        return false;
      }
    } else if (currentStep === 2) {
      if (scheduleType === 'SCHEDULED' && !scheduledAt) {
        setError('Please specify a date and time to schedule the post.');
        return false;
      }
      if (scheduleType === 'SCHEDULED' && new Date(scheduledAt).getTime() <= Date.now()) {
        setError('Scheduled date must be in the future.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = () => {
    setError('');
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handlePublish = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    setError('');
    try {
      const tagsArray = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      
      const payload = {
        name,
        campaignKind: 'SOCIAL',
        description,
        channel: 'SOCIAL',
        tags: tagsArray,
        platforms: selectedPlatforms,
        content: {
          text: socialMessage,
          imageUrl: socialImageUrl || undefined,
          linkUrl: socialLink || undefined
        },
        scheduledAt: scheduleType === 'SCHEDULED' ? new Date(scheduledAt).toISOString() : null
      };

      const createRes = await API.post('/marketing/social', payload);
      const campaign = createRes.data;

      if (scheduleType === 'IMMEDIATE') {
        // Trigger immediate publishing on the backend
        await API.post(`/marketing/social/${campaign.id}/publish`);
        router.push(`/marketing/campaigns/social/${campaign.id}`);
      } else {
        router.push('/marketing?tab=campaigns');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to submit campaign. Check Meta/LinkedIn authorization.');
    } finally {
      setSubmitting(false);
    }
  };

  const getPlatformConfigStatus = (platform: string) => {
    const keyMap: Record<string, string> = {
      FACEBOOK: 'facebookpages',
      INSTAGRAM: 'instagrambusiness',
      LINKEDIN: 'linkedinpages'
    };
    const key = keyMap[platform];
    return !!connectorStatuses[key]?.configured;
  };

  const isFbConfig = getPlatformConfigStatus('FACEBOOK');
  const isIgConfig = getPlatformConfigStatus('INSTAGRAM');
  const isLiConfig = getPlatformConfigStatus('LINKEDIN');

  const inputCls = 'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2.5 text-[13px] text-[#1A1A1A] outline-none focus:border-pink-500 transition-all placeholder:text-[#BBB]';
  const labelCls = 'block text-[10px] font-bold text-[#888] uppercase tracking-wider mb-1.5';

  // Character limit helpers (Instagram max = 2200, FB/LinkedIn = liberal)
  const CHAR_LIMIT = 2200;
  const charCount = socialMessage.length;
  const charPct = Math.min((charCount / CHAR_LIMIT) * 100, 100);
  const charColor = charPct >= 100 ? '#EF4444' : charPct >= 80 ? '#F59E0B' : '#10B981';
  const ringCircumference = 2 * Math.PI * 10; // r=10
  const ringOffset = ringCircumference - (charPct / 100) * ringCircumference;

  return (
    <MainLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
          {/* Navigation back */}
        <button
          onClick={() => router.push('/marketing/campaigns/new')}
          className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          Change Campaign Type
        </button>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch">
          {/* Left panel — forms */}
          <div className="flex-1 bg-white border border-black/6 rounded-[20px] p-6 shadow-sm flex flex-col justify-between min-h-[580px]">
            <div className="space-y-6">
              <div className="border-b border-black/5 pb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-pink-600 uppercase tracking-widest">Step {currentStep + 1} of 4</span>
                </div>
                {/* Step progress bar */}
                <div className="flex gap-1.5 mb-3">
                  {steps.map((_, idx) => (
                    <div
                      key={idx}
                      className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{
                        background: idx < currentStep
                          ? '#EC4899'
                          : idx === currentStep
                          ? '#EC4899'
                          : '#F5F1EB'
                      }}
                    />
                  ))}
                </div>
                <h2 className="text-lg font-bold text-[#1A1A1A] mt-1">{steps[currentStep].name}</h2>
                <p className="text-[11px] text-[#999] mt-0.5">{steps[currentStep].description}</p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-[12px] text-red-600 bg-red-50 border border-red-100 rounded-[8px] p-3">
                  <AlertCircle size={14} className="shrink-0" />
                  <span className="font-semibold">{error}</span>
                </div>
              )}

              {loadingStatuses ? (
                <div className="flex flex-col items-center justify-center py-20 text-[#BBB]">
                  <Loader2 size={24} className="animate-spin mb-2" />
                  <p className="text-[13px]">Checking tenant settings and integration tokens...</p>
                </div>
              ) : (
                <>
                  {/* STEP 1: TARGET PLATFORMS & BASICS */}
                  {currentStep === 0 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                          <label className={labelCls}>Campaign / Post Title *</label>
                          <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="e.g. Meta Ads Intake Announcement June"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Brief Internal Description</label>
                          <input
                            type="text"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            placeholder="e.g. Launching brand banner"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Tags (comma separated)</label>
                          <input
                            type="text"
                            value={tags}
                            onChange={e => setTags(e.target.value)}
                            placeholder="e.g. meta, organic, leads"
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <p className={labelCls}>Select Brand Platforms to Publish</p>
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { id: 'FACEBOOK', label: 'Facebook Page', icon: Facebook, color: '#1877F2', bg: '#EBF5FF', configured: isFbConfig },
                            { id: 'INSTAGRAM', label: 'Instagram Business', icon: Instagram, color: '#E1306C', bg: '#FFF0F5', configured: isIgConfig },
                            { id: 'LINKEDIN', label: 'LinkedIn Company', icon: Linkedin, color: '#0A66C2', bg: '#EDF5FC', configured: isLiConfig }
                          ].map(plat => {
                            const selected = selectedPlatforms.includes(plat.id);
                            return (
                              <div key={plat.id} className="relative">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePlatform(plat.id, plat.configured)}
                                  className={`w-full flex flex-col items-center gap-3 p-4 rounded-[16px] border-2 text-center transition-all ${
                                    !plat.configured
                                      ? 'opacity-40 cursor-not-allowed border-dashed border-black/8 bg-black/2'
                                      : selected
                                      ? 'shadow-sm font-bold'
                                      : 'border-black/6 bg-[#F9F7F4] text-[#555] hover:border-black/20 hover:bg-white'
                                  }`}
                                  style={selected && plat.configured ? { borderColor: plat.color, background: plat.bg, color: plat.color } : {}}
                                >
                                  <plat.icon size={22} style={{ color: selected && plat.configured ? plat.color : '#888' }} />
                                  <span className="text-[11px] leading-none tracking-tight">{plat.label}</span>
                                  {selected && plat.configured && (
                                    <CheckCircle size={14} className="absolute top-2 right-2" style={{ color: plat.color }} />
                                  )}
                                </button>
                                
                                {!plat.configured && (
                                  <p className="text-[8px] font-bold text-amber-600 mt-1 text-center">
                                    ⚠️ Unconfigured. Enable in Settings.
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: CONTENT EDITOR */}
                  {currentStep === 1 && (
                    <div className="space-y-4">
                      <div>
                        <label className={labelCls}>Post Message / Caption *</label>
                        <textarea
                          value={socialMessage}
                          onChange={e => setSocialMessage(e.target.value)}
                          placeholder="Write your campaign update content..."
                          rows={4}
                          className={inputCls + ' resize-none'}
                        />
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[10px] text-[#BBB]">Tip: Keep text punchy for social audiences.</span>
                          {/* Character ring counter */}
                          <div className="flex items-center gap-1.5">
                            <svg width={26} height={26} className="-rotate-90">
                              <circle cx={13} cy={13} r={10} fill="none" stroke="#F5F1EB" strokeWidth={2.5} />
                              <circle
                                cx={13} cy={13} r={10}
                                fill="none"
                                stroke={charColor}
                                strokeWidth={2.5}
                                strokeDasharray={ringCircumference}
                                strokeDashoffset={ringOffset}
                                strokeLinecap="round"
                                style={{ transition: 'stroke-dashoffset 0.2s, stroke 0.2s' }}
                              />
                            </svg>
                            <span
                              className="text-[10px] font-bold"
                              style={{ color: charColor }}
                            >
                              {CHAR_LIMIT - charCount < 0 ? CHAR_LIMIT - charCount : charCount > CHAR_LIMIT * 0.8 ? `${CHAR_LIMIT - charCount}` : ''}
                            </span>
                            <span className="text-[10px] text-[#BBB]">{charCount}/{CHAR_LIMIT}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className={labelCls + ' flex items-center gap-1.5'}><ImageIcon size={11} /> Image URL</label>
                        <input
                          type="url"
                          value={socialImageUrl}
                          onChange={e => setSocialImageUrl(e.target.value)}
                          placeholder="https://your-crm-server.com/uploads/banner.jpg"
                          className={inputCls}
                        />
                        {selectedPlatforms.includes('INSTAGRAM') && !socialImageUrl && (
                          <p className="text-[10px] text-amber-600 mt-1 font-semibold flex items-center gap-1">
                            <AlertCircle size={11} /> Instagram requires an image to create container posts.
                          </p>
                        )}
                      </div>

                      <div>
                        <label className={labelCls + ' flex items-center gap-1.5'}><Link2 size={11} /> Link URL (Facebook/LinkedIn only)</label>
                        <input
                          type="url"
                          value={socialLink}
                          onChange={e => setSocialLink(e.target.value)}
                          placeholder="https://your-academy.com/apply-now"
                          className={inputCls}
                        />
                      </div>
                    </div>
                  )}

                  {/* STEP 3: LAUNCH SCHEDULE */}
                  {currentStep === 2 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setScheduleType('IMMEDIATE')}
                          className={`p-5 rounded-[16px] border-2 text-left flex flex-col justify-between min-h-[140px] transition-all ${
                            scheduleType === 'IMMEDIATE'
                              ? 'border-pink-600 bg-pink-50/40 text-pink-600 shadow-sm'
                              : 'border-black/6 bg-[#F9F7F4] hover:bg-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-[8px] bg-pink-100 flex items-center justify-center text-pink-600">
                            <Send size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1A1A1A]">Publish Now</p>
                            <p className="text-[11px] text-[#666] mt-0.5">Post the content directly to the selected feeds immediately.</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setScheduleType('SCHEDULED')}
                          className={`p-5 rounded-[16px] border-2 text-left flex flex-col justify-between min-h-[140px] transition-all ${
                            scheduleType === 'SCHEDULED'
                              ? 'border-pink-600 bg-pink-50/40 text-pink-600 shadow-sm'
                              : 'border-black/6 bg-[#F9F7F4] hover:bg-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-[8px] bg-pink-100 flex items-center justify-center text-pink-600">
                            <Clock size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1A1A1A]">Schedule Post</p>
                            <p className="text-[11px] text-[#666] mt-0.5">Define a date and time to publish the post automatically.</p>
                          </div>
                        </button>
                      </div>

                      {scheduleType === 'SCHEDULED' && (
                        <div className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-5 space-y-3">
                          <label className={labelCls}>Publish Date & Time (Local Time)</label>
                          <input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={e => setScheduledAt(e.target.value)}
                            className="w-full bg-white border border-black/8 rounded-[8px] px-3.5 py-2.5 text-[13px] outline-none focus:border-pink-600"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 4: REVIEW & CONFIRM */}
                  {currentStep === 3 && (
                    <div className="space-y-4">
                      <div className="bg-[#F9F7F4] rounded-[16px] border border-black/5 p-5 divide-y divide-black/5 space-y-4">
                        <div>
                          <h3 className="text-sm font-bold text-[#1A1A1A]">Social Campaign: {name}</h3>
                          <p className="text-xs text-[#555] mt-1">{description || 'No description.'}</p>
                        </div>
                        
                        <div className="pt-4 grid grid-cols-2 gap-4 text-[12px]">
                          <div>
                            <p className="text-[#888] font-bold text-[9px] uppercase tracking-wide">Target Platforms</p>
                            <div className="flex gap-1.5 mt-1.5">
                              {selectedPlatforms.map(p => (
                                <span key={p} className="bg-white border border-black/5 px-2 py-0.5 rounded-[6px] font-semibold text-[10px] text-[#444]">
                                  {p}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-[#888] font-bold text-[9px] uppercase tracking-wide">Launch Time</p>
                            <p className="font-semibold text-[#1A1A1A] mt-1">
                              {scheduleType === 'IMMEDIATE' ? 'Now (Real-time)' : `Scheduled for ${new Date(scheduledAt).toLocaleString()}`}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-pink-50 border border-pink-100 rounded-[12px] p-4 flex gap-2.5">
                        <AlertCircle size={15} className="text-pink-600 shrink-0 mt-0.5" />
                        <p className="text-[11px] leading-relaxed text-pink-800">
                          {scheduleType === 'IMMEDIATE'
                            ? 'Warning: Publishing will upload directly to public social feeds. Ensure your text caption and image links contain no spelling errors.'
                            : 'This campaign will be scheduled in the background. Ensure the tokens are not expired.'}
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Wizard Navigation Footer */}
            <div className="flex gap-3 border-t border-black/5 pt-5 mt-8 shrink-0">
              <button
                type="button"
                onClick={currentStep === 0 ? () => router.push('/marketing/campaigns/new') : handleBack}
                disabled={submitting}
                className="flex-1 py-2.5 text-[13px] font-bold text-[#555] hover:text-[#1A1A1A] hover:bg-black/5 rounded-[8px] border border-black/8 transition-colors flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <ArrowLeft size={13} />
                {currentStep === 0 ? 'Exit' : 'Back'}
              </button>

              {currentStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 bg-[#1A1A1A] hover:bg-[#333] text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-colors flex items-center justify-center gap-1"
                >
                  Continue
                  <ArrowRight size={13} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={submitting}
                  className="flex-1 bg-pink-600 hover:bg-pink-700 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={13} className="animate-spin" /> : <Globe size={13} />}
                  {scheduleType === 'IMMEDIATE' ? 'Publish Campaign Now' : 'Schedule Social Post'}
                </button>
              )}
            </div>
          </div>

          {/* Right panel — Live Feed Simulator */}
          <div className="w-full lg:w-[420px] bg-white border border-black/6 rounded-[20px] p-5 shrink-0 flex flex-col">
            <h3 className="text-xs font-bold text-[#888] uppercase tracking-wider mb-3">Live Feed Simulator</h3>
            
            {selectedPlatforms.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-black/8 rounded-[12px] p-6 text-center text-[#BBB] min-h-[300px]">
                <Globe size={32} className="opacity-20 mb-2" />
                <p className="text-[12px]">Select platforms and type content to see the live feed mockup preview here.</p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col gap-4">
                {/* Platform tabs */}
                <div className="flex border-b border-black/5 gap-2">
                  {selectedPlatforms.map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setActivePreviewTab(p)}
                      className={`pb-2 px-1 text-[11px] font-bold tracking-tight border-b-2 transition-all ${
                        activePreviewTab === p
                          ? 'border-pink-600 text-[#1A1A1A]'
                          : 'border-transparent text-[#888]'
                      }`}
                    >
                      {p === 'FACEBOOK' && 'Facebook'}
                      {p === 'INSTAGRAM' && 'Instagram'}
                      {p === 'LINKEDIN' && 'LinkedIn'}
                    </button>
                  ))}
                </div>

                {/* Simulated Post Layout */}
                <div className="bg-[#F3F4F6] border border-black/8 rounded-[12px] p-4 flex-1 overflow-y-auto max-h-[480px]">
                  {/* FACEBOOK */}
                  {activePreviewTab === 'FACEBOOK' && (
                    <div className="bg-white rounded-[8px] p-3 shadow-sm border border-black/5 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-[#1877F2]/10 text-[#1877F2] font-bold flex items-center justify-center text-sm">
                          F
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-[#1A1A1A]">Your Brand Page</p>
                          <p className="text-[10px] text-[#888]">Sponsored • Just now</p>
                        </div>
                      </div>
                      
                      <p className="text-xs text-[#1A1A1A] whitespace-pre-wrap leading-relaxed">
                        {socialMessage || 'Type message body details in Step 2...'}
                      </p>

                      {socialImageUrl && (
                        <div className="border border-black/5 rounded-[6px] overflow-hidden bg-black/5">
                          <img src={socialImageUrl} alt="Feed Post" className="w-full object-cover max-h-48" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        </div>
                      )}

                      {socialLink && (
                        <div className="border border-black/5 bg-[#F9FAFB] p-2 rounded-[6px] flex items-center justify-between text-xs">
                          <div className="truncate flex-1 pr-4">
                            <p className="text-[10px] text-[#888] uppercase font-bold tracking-tight">External Link</p>
                            <p className="font-bold text-[#1A1A1A] truncate">{socialLink}</p>
                          </div>
                          <span className="bg-[#E5E7EB] text-[#374151] px-3 py-1 rounded-[4px] font-bold text-[10px]">Learn More</span>
                        </div>
                      )}

                      <div className="border-t border-black/5 pt-2 flex items-center justify-around text-[#666] text-[11px] font-semibold">
                        <span>👍 Like</span>
                        <span>💬 Comment</span>
                        <span>➡️ Share</span>
                      </div>
                    </div>
                  )}

                  {/* INSTAGRAM */}
                  {activePreviewTab === 'INSTAGRAM' && (
                    <div className="bg-white rounded-[8px] border border-black/5 overflow-hidden shadow-sm">
                      <div className="flex items-center gap-2 p-2 border-b border-black/5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-yellow-500 to-purple-600 p-[1px]">
                          <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-[#1A1A1A]">
                            IG
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-[#1A1A1A]">your_brand_business</p>
                      </div>

                      <div className="aspect-square bg-gray-200 flex items-center justify-center">
                        {socialImageUrl ? (
                          <img src={socialImageUrl} alt="Insta" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                        ) : (
                          <ImageIcon size={32} className="text-[#BBB]" />
                        )}
                      </div>

                      <div className="p-3 space-y-2">
                        <div className="flex items-center gap-3 text-[#1A1A1A]">
                          <span>❤️</span>
                          <span>💬</span>
                          <span>✈️</span>
                        </div>
                        <p className="text-xs text-[#1A1A1A] leading-relaxed">
                          <span className="font-bold mr-1.5">your_brand_business</span>
                          <span className="whitespace-pre-wrap">{socialMessage || 'Type caption in Step 2...'}</span>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* LINKEDIN */}
                  {activePreviewTab === 'LINKEDIN' && (
                    <div className="bg-white rounded-[8px] p-3 shadow-sm border border-black/5 space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-[#0A66C2]/10 text-[#0A66C2] font-bold flex items-center justify-center text-sm">
                          L
                        </div>
                        <div>
                          <p className="text-[12px] font-bold text-[#1A1A1A]">Your Brand Corporate</p>
                          <p className="text-[9px] text-[#888]">1st • Follower Feed</p>
                        </div>
                      </div>

                      <p className="text-xs text-[#1A1A1A] whitespace-pre-wrap leading-relaxed">
                        {socialMessage || 'Type post updates in Step 2...'}
                      </p>

                      {socialImageUrl && (
                        <div className="border border-black/5 rounded-[6px] overflow-hidden bg-black/5">
                          <img src={socialImageUrl} alt="Linkedin post" className="w-full object-cover max-h-48" />
                        </div>
                      )}

                      {socialLink && (
                        <div className="border border-black/5 bg-[#F9FAFB] p-2.5 rounded-[6px] text-xs">
                          <p className="text-[#0A66C2] font-bold truncate">{socialLink}</p>
                          <p className="text-[10px] text-[#888] mt-0.5">Learn more at external site</p>
                        </div>
                      )}

                      <div className="border-t border-black/5 pt-2 flex items-center justify-around text-[#666] text-[11px] font-semibold">
                        <span>👍 Like</span>
                        <span>💬 Comment</span>
                        <span>🔄 Repost</span>
                        <span>➡️ Send</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </MainLayout>
  );
}
