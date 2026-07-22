'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  Mail, Phone, MessageSquare, ArrowLeft, ArrowRight, Check,
  Loader2, Send, Calendar, Users, Layers, AlertCircle, FileText, Plus
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';
import AudienceBuilder from '@/components/marketing/AudienceBuilder';

interface Template {
  id: string;
  name: string;
  channel: string;
  subject?: string;
  content: string;
}

const steps = [
  { name: 'Basics', description: 'Name and campaign kind' },
  { name: 'Channels', description: 'Select channels and templates' },
  { name: 'Audience', description: 'Define target segment' },
  { name: 'Schedule', description: 'Set launch time' },
  { name: 'Review', description: 'Verify details and launch' }
];

export default function DirectCampaignBuilderPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(0);
  
  // Data lists
  const [templates, setTemplates] = React.useState<Template[]>([]);
  const [programs, setPrograms] = React.useState<any[]>([]);
  const [users, setUsers] = React.useState<any[]>([]);
  
  // Form State
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [type, setType] = React.useState('BROADCAST'); // BROADCAST | DRIP
  const [tags, setTags] = React.useState('');
  const [channels, setChannels] = React.useState<string[]>([]);
  const [templateIds, setTemplateIds] = React.useState<Record<string, string>>({});
  const [audienceFilters, setAudienceFilters] = React.useState({
    city: '',
    stage: '',
    tag: '',
    leadSource: '',
    programId: '',
    assignedId: ''
  });
  const [scheduleType, setScheduleType] = React.useState<'IMMEDIATE' | 'SCHEDULED'>('IMMEDIATE');
  const [scheduledAt, setScheduledAt] = React.useState('');
  
  // UX States
  const [loadingData, setLoadingData] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [audienceCount, setAudienceCount] = React.useState<number | null>(null);
  const [audienceLoading, setAudienceLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true);
        const [templatesRes, programsRes, usersRes] = await Promise.all([
          API.get('/templates'),
          API.get('/programs'),
          API.get('/auth/users')
        ]);
        setTemplates(templatesRes.data || []);
        setPrograms(programsRes.data || []);
        setUsers(usersRes.data || []);
      } catch (err) {
        console.error('Error fetching data for direct campaign builder:', err);
        setError('Failed to load templates or program metadata. Please check your connection.');
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  // Sync template selection
  const handleToggleChannel = (channel: string) => {
    setChannels(prev => {
      if (prev.includes(channel)) {
        const next = prev.filter(c => c !== channel);
        const nextTpl = { ...templateIds };
        delete nextTpl[channel];
        setTemplateIds(nextTpl);
        return next;
      } else {
        return [...prev, channel];
      }
    });
  };

  const handleSelectTemplate = (channel: string, tplId: string) => {
    setTemplateIds(prev => ({
      ...prev,
      [channel]: tplId
    }));
  };

  const handleFiltersChange = (newFilters: any) => {
    setAudienceFilters(newFilters);
    // Reset audience count so they have to preview again or let it fetch automatically
    setAudienceCount(null);
  };

  const fetchAudienceCount = async () => {
    setAudienceLoading(true);
    try {
      const res = await API.post('/marketing/audience-preview', audienceFilters);
      setAudienceCount(res.data.count ?? 0);
    } catch (err) {
      console.error(err);
    } finally {
      setAudienceLoading(false);
    }
  };

  // Run automatically when step becomes Audience (2)
  React.useEffect(() => {
    if (currentStep === 2) {
      fetchAudienceCount();
    }
  }, [currentStep, audienceFilters]);

  // Form Validation per step
  const validateStep = () => {
    setError('');
    if (currentStep === 0) {
      if (!name.trim()) {
        setError('Campaign Name is required.');
        return false;
      }
    } else if (currentStep === 1) {
      if (channels.length === 0) {
        setError('Please select at least one delivery channel.');
        return false;
      }
      for (const ch of channels) {
        if (!templateIds[ch]) {
          setError(`Please select a template for the ${ch} channel.`);
          return false;
        }
      }
    } else if (currentStep === 3) {
      if (scheduleType === 'SCHEDULED' && !scheduledAt) {
        setError('Please pick a date and time to schedule the campaign.');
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

  const handleLaunch = async () => {
    if (!validateStep()) return;
    setSubmitting(true);
    setError('');
    try {
      // 1. Create campaign
      const tagsArray = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      
      const payload = {
        name,
        description,
        type,
        campaignKind: 'DIRECT',
        channels,
        templateIds,
        audienceFilters,
        scheduledAt: scheduleType === 'SCHEDULED' ? new Date(scheduledAt).toISOString() : null,
        tags: tagsArray,
        channel: channels.length === 1 ? channels[0] : 'MULTI'
      };

      const createRes = await API.post('/marketing/direct', payload);
      const campaign = createRes.data;

      // 2. Execute/Run immediately if set to immediate
      if (scheduleType === 'IMMEDIATE') {
        await API.post(`/marketing/direct/${campaign.id}/execute`);
        router.push(`/marketing/campaigns/direct/${campaign.id}`);
      } else {
        // If scheduled, redirect to list tab
        router.push('/marketing?tab=campaigns');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || 'An error occurred while launching the campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = 'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2.5 text-[13px] text-[#1A1A1A] outline-none focus:border-indigo-500 transition-all placeholder:text-[#BBB]';
  const labelCls = 'block text-[10px] font-bold text-[#888] uppercase tracking-wider mb-1.5';

  return (
    <MainLayout>
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Navigation back */}
        <button
          onClick={() => router.push('/marketing/campaigns/new')}
          className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] mb-6 transition-colors"
        >
          <ArrowLeft size={14} />
          Change Campaign Type
        </button>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar Step Indicator */}
          <div className="w-full lg:w-64 bg-white border border-black/6 rounded-[16px] p-5 shrink-0">
            <h3 className="text-xs font-bold text-[#888] uppercase tracking-wider mb-4">Direct Campaign Flow</h3>
            <div className="flex lg:flex-col gap-3 lg:gap-5 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
              {steps.map((s, idx) => {
                const isCompleted = idx < currentStep;
                const isActive = idx === currentStep;
                return (
                  <div key={idx} className="flex items-center lg:items-start gap-3 shrink-0">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCompleted ? 'bg-indigo-600 text-white' :
                      isActive ? 'bg-indigo-50 border border-indigo-600 text-indigo-600 ring-4 ring-indigo-50' :
                      'bg-[#F5F1EB] text-[#888]'
                    }`}>
                      {isCompleted ? <Check size={12} /> : idx + 1}
                    </div>
                    <div className="hidden lg:block">
                      <p className={`text-[12px] font-bold ${isActive ? 'text-indigo-600' : 'text-[#1A1A1A]'}`}>{s.name}</p>
                      <p className="text-[10px] text-[#999] mt-0.5">{s.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Builder Workspace */}
          <div className="flex-1 bg-white border border-black/6 rounded-[20px] p-6 shadow-sm w-full flex flex-col justify-between min-h-[550px]">
            
            {/* Steps Content wrapper */}
            <div className="space-y-6">
              <div className="border-b border-black/5 pb-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Step {currentStep + 1} of 5</span>
                </div>
                {/* Step progress bar */}
                <div className="flex gap-1.5 mb-3">
                  {steps.map((_, idx) => (
                    <div
                      key={idx}
                      className="flex-1 h-1 rounded-full transition-all duration-300"
                      style={{
                        background: idx <= currentStep ? '#6366F1' : '#F5F1EB'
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

              {loadingData ? (
                <div className="flex flex-col items-center justify-center py-20 text-[#BBB]">
                  <Loader2 size={24} className="animate-spin mb-2" />
                  <p className="text-[13px]">Loading templates and meta resources...</p>
                </div>
              ) : (
                <>
                  {/* STEP 1: BASICS */}
                  {currentStep === 0 && (
                    <div className="space-y-4">
                      <div>
                        <label className={labelCls}>Campaign Name *</label>
                        <input
                          type="text"
                          value={name}
                          onChange={e => setName(e.target.value)}
                          placeholder="e.g. Winter Intake Reminder"
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label className={labelCls}>Description</label>
                        <textarea
                          value={description}
                          onChange={e => setDescription(e.target.value)}
                          placeholder="What is this campaign's target or purpose?"
                          rows={3}
                          className={inputCls + ' resize-none'}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Campaign Mode</label>
                          <select
                            value={type}
                            onChange={e => setType(e.target.value)}
                            className={inputCls}
                          >
                            <option value="BROADCAST">Broadcast (One-time blast)</option>
                            <option value="DRIP">Drip Campaign (Multi-stage nurture)</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Tags (comma separated)</label>
                          <input
                            type="text"
                            value={tags}
                            onChange={e => setTags(e.target.value)}
                            placeholder="e.g. winter, hotspots, sms"
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: CHANNELS & TEMPLATES */}
                  {currentStep === 1 && (
                    <div className="space-y-6">
                      <div>
                        <p className={labelCls}>Select Messaging Channels</p>
                        <div className="grid grid-cols-3 gap-3 mt-2">
                          {[
                            { value: 'EMAIL', label: 'Email', icon: Mail, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
                            { value: 'SMS', label: 'SMS', icon: Phone, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
                            { value: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' }
                          ].map(ch => {
                            const isSelected = channels.includes(ch.value);
                            return (
                              <button
                                key={ch.value}
                                onClick={() => handleToggleChannel(ch.value)}
                                className={`flex flex-col items-center gap-2.5 p-4 rounded-[12px] border-2 text-center transition-all ${
                                  isSelected
                                    ? `border-current ${ch.color} ${ch.bg} font-bold shadow-sm`
                                    : 'border-black/6 bg-[#F9F7F4] text-[#555] hover:border-black/20 hover:bg-white'
                                }`}
                              >
                                <ch.icon size={20} className={isSelected ? ch.color : 'text-[#888]'} />
                                <span className="text-[12px] tracking-tight">{ch.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Template Selector per Channel */}
                      {channels.map(ch => {
                        const channelTemplates = templates.filter(t => t.channel === ch);
                        return (
                          <div key={ch} className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-4 space-y-3">
                            <div className="flex items-center gap-2">
                              {ch === 'EMAIL' && <Mail size={14} className="text-blue-600" />}
                              {ch === 'SMS' && <Phone size={14} className="text-amber-600" />}
                              {ch === 'WHATSAPP' && <MessageSquare size={14} className="text-emerald-600" />}
                              <span className="text-xs font-bold text-[#1A1A1A] uppercase tracking-wide">{ch} Template Setup</span>
                            </div>

                            {channelTemplates.length === 0 ? (
                              <div className="text-xs text-[#999] py-1">
                                No templates found for this channel. Go to Templates to create one.
                              </div>
                            ) : (
                              <div>
                                <label className={labelCls}>Select template</label>
                                <select
                                  value={templateIds[ch] || ''}
                                  onChange={e => handleSelectTemplate(ch, e.target.value)}
                                  className="w-full bg-white border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none"
                                >
                                  <option value="">-- Choose a template --</option>
                                  {channelTemplates.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                  ))}
                                </select>
                                
                                {templateIds[ch] && (
                                  <div className="mt-3 p-3 bg-white border border-black/5 rounded-[8px] text-[11px] text-[#555] max-h-32 overflow-y-auto">
                                    <p className="font-bold text-[#1A1A1A] mb-1">Preview:</p>
                                    {templates.find(t => t.id === templateIds[ch])?.content}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* STEP 3: AUDIENCE */}
                  {currentStep === 2 && (
                    <div className="space-y-4">
                      <AudienceBuilder
                        filters={audienceFilters}
                        onFiltersChange={handleFiltersChange}
                        programs={programs}
                        users={users}
                      />
                      
                      <div className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-4 flex items-center justify-between mt-4">
                        <div>
                          <p className="text-[12px] font-bold text-[#1A1A1A]">Segment Verification</p>
                          <p className="text-[11px] text-[#888] mt-0.5">Leads matching current filter criteria.</p>
                        </div>
                        <div className="text-right">
                          {audienceLoading ? (
                            <div className="flex items-center gap-1 text-xs text-[#999] font-semibold">
                              <Loader2 size={13} className="animate-spin text-[#999]" /> Recalculating...
                            </div>
                          ) : (
                            <span className="text-base font-extrabold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-[10px]">
                              {audienceCount !== null ? `${audienceCount.toLocaleString('en-IN')} Leads` : '—'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 4: SCHEDULE */}
                  {currentStep === 3 && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <button
                          type="button"
                          onClick={() => setScheduleType('IMMEDIATE')}
                          className={`p-5 rounded-[16px] border-2 text-left flex flex-col justify-between min-h-[140px] transition-all ${
                            scheduleType === 'IMMEDIATE'
                              ? 'border-indigo-600 bg-indigo-50/40 text-indigo-600 shadow-sm'
                              : 'border-black/6 bg-[#F9F7F4] hover:bg-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-[8px] bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Send size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1A1A1A]">Send Immediately</p>
                            <p className="text-[11px] text-[#666] mt-0.5">Launch campaign and dispatch messages now.</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setScheduleType('SCHEDULED')}
                          className={`p-5 rounded-[16px] border-2 text-left flex flex-col justify-between min-h-[140px] transition-all ${
                            scheduleType === 'SCHEDULED'
                              ? 'border-indigo-600 bg-indigo-50/40 text-indigo-600 shadow-sm'
                              : 'border-black/6 bg-[#F9F7F4] hover:bg-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-[8px] bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Calendar size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1A1A1A]">Schedule for Later</p>
                            <p className="text-[11px] text-[#666] mt-0.5">Define a date and time to trigger automatically.</p>
                          </div>
                        </button>
                      </div>

                      {scheduleType === 'SCHEDULED' && (
                        <div className="bg-[#F9F7F4] border border-black/5 rounded-[12px] p-5 space-y-3">
                          <label className={labelCls}>Scheduled Date & Time (Local Time)</label>
                          <input
                            type="datetime-local"
                            value={scheduledAt}
                            onChange={e => setScheduledAt(e.target.value)}
                            className="w-full bg-white border border-black/8 rounded-[8px] px-3.5 py-2.5 text-[13px] outline-none focus:border-indigo-600"
                          />
                          <p className="text-[10px] text-amber-600 font-semibold flex items-center gap-1.5">
                            <AlertCircle size={11} /> Ensure your server timezone configuration aligns correctly.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 5: REVIEW */}
                  {currentStep === 4 && (
                    <div className="space-y-4">
                      <div className="bg-[#F9F7F4] rounded-[16px] border border-black/5 p-5 divide-y divide-black/5 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-base font-bold text-[#1A1A1A]">{name}</h3>
                            <p className="text-xs text-[#555] mt-1">{description || 'No description provided.'}</p>
                          </div>
                          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full uppercase">
                            {type}
                          </span>
                        </div>

                        <div className="pt-4 grid grid-cols-2 gap-4 text-[12px]">
                          <div>
                            <p className="text-[#888] font-bold uppercase text-[9px] tracking-wide">Target Channels</p>
                            <div className="flex gap-2 mt-1">
                              {channels.map(c => (
                                <span key={c} className="bg-white border border-black/5 text-[#444] px-2 py-0.5 rounded-[6px] font-semibold text-[10px]">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                          <div>
                            <p className="text-[#888] font-bold uppercase text-[9px] tracking-wide">Campaign Launch</p>
                            <p className="font-semibold text-[#1A1A1A] mt-1">
                              {scheduleType === 'IMMEDIATE' ? 'Immediately after creation' : `Scheduled for ${new Date(scheduledAt).toLocaleString()}`}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 grid grid-cols-2 gap-4 text-[12px]">
                          <div>
                            <p className="text-[#888] font-bold uppercase text-[9px] tracking-wide">Audience Segment</p>
                            <span className="font-bold text-[#1A1A1A] block mt-1">
                              {audienceCount !== null ? `${audienceCount.toLocaleString('en-IN')} Leads` : 'Recalculating...'}
                            </span>
                          </div>
                          <div>
                            <p className="text-[#888] font-bold uppercase text-[9px] tracking-wide">Tags</p>
                            <p className="font-semibold text-[#555] mt-1">{tags || 'No tags'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-indigo-50 border border-indigo-100 rounded-[12px] p-4 flex gap-2.5">
                        <AlertCircle size={15} className="text-indigo-600 shrink-0 mt-0.5" />
                        <p className="text-[11px] leading-relaxed text-indigo-800">
                          {scheduleType === 'IMMEDIATE'
                            ? 'Warning: Pressing launch will execute the campaign in real-time. Make sure templates, placeholders, and contact details are verified.'
                            : 'This campaign will be created as scheduled. You can cancel or pause it anytime before launch.'}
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
                  onClick={handleLaunch}
                  disabled={submitting}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-[8px] text-[13px] font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  {scheduleType === 'IMMEDIATE' ? 'Launch Campaign Now' : 'Schedule Campaign'}
                </button>
              )}
            </div>

          </div>
        </div>
      </div>
    </MainLayout>
  );
}
