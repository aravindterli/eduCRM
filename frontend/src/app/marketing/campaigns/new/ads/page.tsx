'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Check, Loader2, Facebook, Linkedin, BarChart2,
  Target, TrendingUp, Users, DollarSign, Calendar, Image as ImageIcon,
  Link2, Type, AlignLeft, MousePointer, AlertCircle, Globe, Megaphone,
  ChevronDown, Plus, X, ZapIcon, Eye, Send
} from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import API from '@/services/api';

// ─── Constants ────────────────────────────────────────────────────────────────

const PLATFORMS = [
  {
    id: 'META',
    label: 'Meta Ads',
    subLabel: 'Facebook & Instagram',
    icon: Facebook,
    color: '#1877F2',
    bg: '#1877F2',
    configKey: 'metaleads',
  },
  {
    id: 'GOOGLE',
    label: 'Google Ads',
    subLabel: 'Search, Display & YouTube',
    icon: BarChart2,
    color: '#EA4335',
    bg: '#EA4335',
    configKey: 'googleads',
  },
  {
    id: 'LINKEDIN',
    label: 'LinkedIn Ads',
    subLabel: 'B2B Professional Network',
    icon: Linkedin,
    color: '#0A66C2',
    bg: '#0A66C2',
    configKey: 'linkedin',
  },
];

const OBJECTIVES = [
  { value: 'LEAD_GEN',    label: 'Lead Generation',   desc: 'Capture contact info from interested prospects', icon: Users,      color: '#8B5CF6', recommended: true },
  { value: 'CONVERSIONS', label: 'Conversions',        desc: 'Drive website sign-ups, purchases or form fills', icon: TrendingUp,  color: '#059669' },
  { value: 'TRAFFIC',     label: 'Website Traffic',    desc: 'Send people to your website or landing page',    icon: Globe,       color: '#0EA5E9' },
  { value: 'AWARENESS',   label: 'Brand Awareness',    desc: 'Reach maximum people and build brand recall',    icon: Megaphone,   color: '#F59E0B' },
  { value: 'ENGAGEMENT',  label: 'Engagement',         desc: 'Get likes, comments, shares and post interactions', icon: ZapIcon,  color: '#EC4899' },
  { value: 'APP_INSTALLS',label: 'App Installs',       desc: 'Drive mobile app downloads from ads',            icon: Target,      color: '#6366F1' },
];

const CTA_BUTTONS = ['LEARN_MORE', 'SIGN_UP', 'CONTACT_US', 'APPLY_NOW', 'GET_QUOTE', 'DOWNLOAD', 'BOOK_NOW', 'GET_STARTED', 'REGISTER_NOW'];

const steps = [
  { name: 'Platform & Objective', icon: Target },
  { name: 'Budget & Schedule',    icon: DollarSign },
  { name: 'Audience Targeting',   icon: Users },
  { name: 'Ad Creative',          icon: Type },
  { name: 'Review & Launch',      icon: Send },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function StepDot({ label, icon: Icon, index, current, total }: any) {
  const done = index < current;
  const active = index === current;
  return (
    <div className="flex flex-col items-center gap-1.5 flex-1">
      <div className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
        done   ? 'bg-violet-600 text-white shadow-lg shadow-violet-200' :
        active ? 'bg-[#1A1A1A] text-white shadow-lg' :
                 'bg-[#F5F1EB] text-[#BBB] border border-black/8'
      }`}>
        {done ? <Check size={16} strokeWidth={2.5} /> : <Icon size={16} />}
        {index < total - 1 && (
          <div className={`absolute left-full top-1/2 -translate-y-1/2 h-[2px] w-[calc(100%-2.5rem)] ml-1 rounded-full transition-all duration-500 ${done ? 'bg-violet-600' : 'bg-[#E5E0D8]'}`}
            style={{ width: 'calc(100% + 1rem)' }}
          />
        )}
      </div>
      <span className={`text-[10px] font-bold text-center leading-tight ${active ? 'text-[#1A1A1A]' : done ? 'text-violet-600' : 'text-[#BBB]'}`}>
        {label}
      </span>
    </div>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-black/6 rounded-[16px] overflow-hidden">
      <div className="px-6 py-4 border-b border-black/6 bg-[#F9F7F4]">
        <p className="text-[11px] font-black text-[#888] uppercase tracking-wider">{title}</p>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

function InputField({ label, required, children, hint }: { label: string; required?: boolean; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[12px] font-bold text-[#555] flex items-center gap-1">
        {label} {required && <span className="text-violet-600">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-[#999]">{hint}</p>}
    </div>
  );
}

const inputCls = "w-full px-4 py-2.5 bg-[#F9F7F4] border border-black/8 rounded-[10px] text-[13px] text-[#1A1A1A] outline-none focus:border-violet-400 focus:bg-white transition-all placeholder:text-[#BBB]";

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function NewAdsCampaignPage() {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [connectorStatuses, setConnectorStatuses] = React.useState<Record<string, any>>({});

  // Step 1 — Platform & Objective
  const [platform, setPlatform] = React.useState('');
  const [objective, setObjective] = React.useState('LEAD_GEN');
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');

  // Step 2 — Budget & Schedule
  const [budgetType, setBudgetType] = React.useState<'DAILY' | 'LIFETIME'>('DAILY');
  const [budgetAmount, setBudgetAmount] = React.useState('');
  const [currency] = React.useState('INR');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');

  // Step 3 — Targeting
  const [ageMin, setAgeMin] = React.useState('18');
  const [ageMax, setAgeMax] = React.useState('65');
  const [genders, setGenders] = React.useState<string[]>([]);
  const [locationInput, setLocationInput] = React.useState('');
  const [locations, setLocations] = React.useState<string[]>([]);
  const [interestInput, setInterestInput] = React.useState('');
  const [interests, setInterests] = React.useState<string[]>([]);
  const [keywords, setKeywords] = React.useState<string[]>([]);
  const [keywordInput, setKeywordInput] = React.useState('');

  // Step 4 — Creative
  const [headline, setHeadline] = React.useState('');
  const [primaryText, setPrimaryText] = React.useState('');
  const [adDescription, setAdDescription] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('');
  const [destinationUrl, setDestinationUrl] = React.useState('');
  const [ctaButton, setCtaButton] = React.useState('LEARN_MORE');

  React.useEffect(() => {
    API.get('/tenant/connectors/status')
      .then(r => setConnectorStatuses(r.data.connectors || {}))
      .catch(() => {});
  }, []);

  const platformConfigured = (p: string) => {
    const key = PLATFORMS.find(pl => pl.id === p)?.configKey || '';
    return connectorStatuses[key]?.configured === true;
  };

  const addTag = (value: string, list: string[], setList: (v: string[]) => void) => {
    const trimmed = value.trim();
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed]);
    }
  };

  const removeTag = (value: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.filter(i => i !== value));
  };

  const TagBadge = ({ value, onRemove }: { value: string; onRemove: () => void }) => (
    <span className="inline-flex items-center gap-1 bg-violet-50 border border-violet-200 text-violet-700 text-[11px] font-bold px-2 py-0.5 rounded-full">
      {value}
      <button onClick={onRemove} className="hover:text-red-500 transition-colors"><X size={10} /></button>
    </span>
  );

  const validate = () => {
    setError('');
    if (step === 0) {
      if (!platform) return setError('Please select an ad platform.') || false;
      if (!name.trim()) return setError('Campaign name is required.') || false;
    }
    if (step === 1) {
      if (!budgetAmount || isNaN(Number(budgetAmount)) || Number(budgetAmount) <= 0) {
        return setError('Please enter a valid budget amount.') || false;
      }
    }
    if (step === 3) {
      if (!headline.trim()) return setError('Ad headline is required.') || false;
      if (!destinationUrl.trim()) return setError('Destination URL is required.') || false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validate()) return;
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (asDraft: boolean) => {
    if (!asDraft && !validate()) return;
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        name,
        description,
        platform,
        objective,
        budgetType,
        budgetAmount: Number(budgetAmount),
        currency,
        targeting: {
          ageMin: Number(ageMin),
          ageMax: Number(ageMax),
          genders,
          locations,
          interests,
          keywords,
        },
        adCreative: {
          headline,
          primaryText,
          description: adDescription,
          imageUrl,
          destinationUrl,
          ctaButton,
        },
        startDate,
        endDate,
      };

      const res = await API.post('/ads', payload);
      const campaignId = res.data.id;

      if (!asDraft && platformConfigured(platform)) {
        await API.post(`/ads/${campaignId}/push`);
      }

      router.push(`/marketing/campaigns/ads/${campaignId}`);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to create campaign. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Step Renders ─────────────────────────────────────────────────────────

  const renderStep1 = () => (
    <div className="space-y-6">
      <SectionCard title="Select Ad Platform">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLATFORMS.map(p => {
            const configured = platformConfigured(p.id);
            const selected = platform === p.id;
            const Icon = p.icon;
            return (
              <button
                key={p.id}
                onClick={() => setPlatform(p.id)}
                className={`relative group rounded-[16px] border-2 p-5 text-left transition-all duration-200 ${
                  selected
                    ? 'border-violet-500 bg-violet-50 shadow-lg shadow-violet-100'
                    : 'border-black/8 bg-white hover:border-black/20 hover:shadow-md'
                }`}
              >
                {!configured && (
                  <span className="absolute top-3 right-3 text-[9px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-full">Setup Required</span>
                )}
                {selected && (
                  <div className="absolute top-3 right-3 w-5 h-5 bg-violet-600 rounded-full flex items-center justify-center">
                    <Check size={11} className="text-white" strokeWidth={3} />
                  </div>
                )}
                <div className="w-12 h-12 rounded-[12px] flex items-center justify-center mb-4" style={{ background: p.color + '18' }}>
                  <Icon size={22} style={{ color: p.color }} />
                </div>
                <p className="text-[14px] font-extrabold text-[#1A1A1A]">{p.label}</p>
                <p className="text-[11px] text-[#888] mt-0.5">{p.subLabel}</p>
                {!configured && (
                  <p className="text-[10px] text-amber-600 mt-2 flex items-center gap-1">
                    <AlertCircle size={10} /> Configure in Settings → Connectors
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Campaign Objective">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {OBJECTIVES.map(obj => {
            const Icon = obj.icon;
            const selected = objective === obj.value;
            return (
              <button
                key={obj.value}
                onClick={() => setObjective(obj.value)}
                className={`relative rounded-[12px] border-2 p-4 text-left transition-all duration-200 ${
                  selected
                    ? 'border-violet-500 bg-violet-50'
                    : 'border-black/8 bg-white hover:border-black/20'
                }`}
              >
                {obj.recommended && (
                  <span className="absolute top-2 right-2 text-[8px] font-black text-white bg-violet-600 px-1.5 py-0.5 rounded-full uppercase">Recommended</span>
                )}
                <div className="w-8 h-8 rounded-[8px] flex items-center justify-center mb-3" style={{ background: obj.color + '18' }}>
                  <Icon size={16} style={{ color: obj.color }} />
                </div>
                <p className="text-[13px] font-bold text-[#1A1A1A]">{obj.label}</p>
                <p className="text-[11px] text-[#888] mt-1 leading-relaxed">{obj.desc}</p>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Campaign Identity">
        <div className="space-y-4">
          <InputField label="Campaign Name" required>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Summer Admissions 2025 — Lead Gen"
              className={inputCls} />
          </InputField>
          <InputField label="Description" hint="Internal note — not shown in the ad">
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              placeholder="What is this campaign for? Any notes for the team."
              rows={3} className={inputCls + ' resize-none'} />
          </InputField>
        </div>
      </SectionCard>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <SectionCard title="Budget Configuration">
        <div className="space-y-5">
          {/* Budget Type Toggle */}
          <InputField label="Budget Type" hint="Daily budget = consistent spend per day. Lifetime = total spend over campaign duration.">
            <div className="flex gap-1 bg-[#F5F1EB] rounded-[10px] p-1 w-fit border border-black/4">
              {(['DAILY', 'LIFETIME'] as const).map(type => (
                <button key={type} onClick={() => setBudgetType(type)}
                  className={`px-5 py-2 rounded-[8px] text-[12px] font-bold transition-all ${
                    budgetType === type ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#888] hover:text-[#1A1A1A]'
                  }`}>
                  {type === 'DAILY' ? 'Daily Budget' : 'Lifetime Budget'}
                </button>
              ))}
            </div>
          </InputField>

          <InputField label={budgetType === 'DAILY' ? 'Daily Budget (₹)' : 'Total Lifetime Budget (₹)'} required>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[#999]">₹</span>
              <input type="number" value={budgetAmount} onChange={e => setBudgetAmount(e.target.value)}
                placeholder="e.g. 500"
                min="1"
                className={inputCls + ' pl-8'} />
            </div>
            {budgetAmount && !isNaN(Number(budgetAmount)) && Number(budgetAmount) > 0 && (
              <p className="text-[11px] text-violet-600 font-semibold mt-1">
                {budgetType === 'DAILY' 
                  ? `≈ ₹${(Number(budgetAmount) * 30).toLocaleString('en-IN')} / month estimated`
                  : `₹${Number(budgetAmount).toLocaleString('en-IN')} total campaign spend`
                }
              </p>
            )}
          </InputField>

          <div className="bg-violet-50 border border-violet-100 rounded-[12px] p-4 text-[12px] text-violet-700">
            <p className="font-bold mb-1">💡 Budget Best Practices (for Lead Generation)</p>
            <ul className="space-y-1 text-[11px] opacity-80">
              <li>• Meta Ads: Minimum ₹100/day for meaningful results</li>
              <li>• Google Ads: ₹200–500/day recommended for search campaigns</li>
              <li>• LinkedIn Ads: Minimum $10/day (≈ ₹850) — B2B audiences are premium</li>
            </ul>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Campaign Schedule">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <InputField label="Start Date">
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className={inputCls} />
          </InputField>
          <InputField label="End Date" hint={budgetType === 'LIFETIME' ? 'Required for lifetime budgets' : 'Optional — leave blank for ongoing'}>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
              min={startDate || new Date().toISOString().split('T')[0]}
              className={inputCls} />
          </InputField>
        </div>
      </SectionCard>
    </div>
  );

  const renderStep3 = () => {
    const genderToggle = (g: string) => {
      setGenders(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
    };

    return (
      <div className="space-y-6">
        <SectionCard title="Demographics">
          <div className="space-y-5">
            <InputField label="Age Range" hint="Adjust to target the right age group for your program">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="text-[10px] text-[#999] font-bold mb-1 block">Min Age</label>
                  <input type="number" value={ageMin} onChange={e => setAgeMin(e.target.value)}
                    min="13" max={ageMax || "65"} className={inputCls} />
                </div>
                <div className="pt-5 text-[#BBB] font-bold">—</div>
                <div className="flex-1">
                  <label className="text-[10px] text-[#999] font-bold mb-1 block">Max Age</label>
                  <input type="number" value={ageMax} onChange={e => setAgeMax(e.target.value)}
                    min={ageMin || "13"} max="65" className={inputCls} />
                </div>
              </div>
            </InputField>

            <InputField label="Gender" hint="Leave empty to target all genders">
              <div className="flex gap-2">
                {['MALE', 'FEMALE', 'ALL'].map(g => (
                  <button key={g} onClick={() => genderToggle(g)}
                    className={`px-4 py-2 rounded-[8px] text-[12px] font-bold border transition-all ${
                      genders.includes(g)
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-[#F9F7F4] text-[#555] border-black/8 hover:border-violet-300'
                    }`}>
                    {g.charAt(0) + g.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </InputField>
          </div>
        </SectionCard>

        <SectionCard title="Geographic Targeting">
          <InputField label="Target Locations" hint="Add cities, states or countries">
            <div className="flex gap-2">
              <input value={locationInput} onChange={e => setLocationInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { addTag(locationInput, locations, setLocations); setLocationInput(''); } }}
                placeholder="e.g. Mumbai, Delhi, Bangalore"
                className={inputCls} />
              <button onClick={() => { addTag(locationInput, locations, setLocations); setLocationInput(''); }}
                className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-[10px] text-[13px] font-bold transition-colors shrink-0">
                <Plus size={14} />
              </button>
            </div>
            {locations.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {locations.map(l => <TagBadge key={l} value={l} onRemove={() => removeTag(l, locations, setLocations)} />)}
              </div>
            )}
          </InputField>
        </SectionCard>

        <SectionCard title="Interest & Keyword Targeting">
          <div className="space-y-5">
            <InputField label="Interests" hint="Topics and behaviors your audience is interested in">
              <div className="flex gap-2">
                <input value={interestInput} onChange={e => setInterestInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { addTag(interestInput, interests, setInterests); setInterestInput(''); } }}
                  placeholder="e.g. Higher Education, MBA, Study Abroad"
                  className={inputCls} />
                <button onClick={() => { addTag(interestInput, interests, setInterests); setInterestInput(''); }}
                  className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-[10px] text-[13px] font-bold transition-colors shrink-0">
                  <Plus size={14} />
                </button>
              </div>
              {interests.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {interests.map(i => <TagBadge key={i} value={i} onRemove={() => removeTag(i, interests, setInterests)} />)}
                </div>
              )}
            </InputField>

            {platform === 'GOOGLE' && (
              <InputField label="Keywords" hint="Search terms your ads should appear for (Google Ads)">
                <div className="flex gap-2">
                  <input value={keywordInput} onChange={e => setKeywordInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { addTag(keywordInput, keywords, setKeywords); setKeywordInput(''); } }}
                    placeholder="e.g. best MBA college, distance learning courses"
                    className={inputCls} />
                  <button onClick={() => { addTag(keywordInput, keywords, setKeywords); setKeywordInput(''); }}
                    className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-[10px] text-[13px] font-bold transition-colors shrink-0">
                    <Plus size={14} />
                  </button>
                </div>
                {keywords.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {keywords.map(k => <TagBadge key={k} value={k} onRemove={() => removeTag(k, keywords, setKeywords)} />)}
                  </div>
                )}
              </InputField>
            )}
          </div>
        </SectionCard>
      </div>
    );
  };

  const renderStep4 = () => (
    <div className="space-y-6">
      <SectionCard title="Ad Copy">
        <div className="space-y-5">
          <InputField label="Headline" required hint="Max 40 characters — the bold title shown in your ad">
            <input value={headline} onChange={e => setHeadline(e.target.value.slice(0, 40))}
              placeholder="e.g. Start Your MBA Journey Today"
              className={inputCls} />
            <p className="text-[10px] text-[#BBB] text-right">{headline.length}/40</p>
          </InputField>

          <InputField label="Primary Text / Caption" hint="The main body of your ad (up to 125 chars recommended)">
            <textarea value={primaryText} onChange={e => setPrimaryText(e.target.value)}
              placeholder="e.g. Join 10,000+ students who transformed their career with our programs. Limited seats — apply now!"
              rows={3} className={inputCls + ' resize-none'} />
          </InputField>

          <InputField label="Ad Description" hint="Shown below headline on some placements">
            <input value={adDescription} onChange={e => setAdDescription(e.target.value)}
              placeholder="e.g. Flexible online & offline programs. Scholarships available."
              className={inputCls} />
          </InputField>
        </div>
      </SectionCard>

      <SectionCard title="Visual & Links">
        <div className="space-y-5">
          <InputField label="Ad Image URL" hint="Direct URL to your ad image (minimum 1200×628px recommended)">
            <input value={imageUrl} onChange={e => setImageUrl(e.target.value)}
              placeholder="https://yourdomain.com/ad-image.jpg"
              className={inputCls} />
            {imageUrl && (
              <div className="mt-2 rounded-[10px] overflow-hidden border border-black/8 max-w-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt="Ad Preview" className="w-full object-cover max-h-32"
                  onError={(e) => { (e.target as any).style.display = 'none'; }} />
              </div>
            )}
          </InputField>

          <InputField label="Destination URL" required hint="Where should people go after clicking your ad?">
            <input value={destinationUrl} onChange={e => setDestinationUrl(e.target.value)}
              placeholder="https://yourdomain.com/apply or landing page URL"
              className={inputCls} />
          </InputField>

          <InputField label="Call-to-Action Button">
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {CTA_BUTTONS.map(cta => (
                <button key={cta} onClick={() => setCtaButton(cta)}
                  className={`py-2 px-3 rounded-[8px] text-[11px] font-bold border transition-all ${
                    ctaButton === cta
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-[#F9F7F4] text-[#555] border-black/8 hover:border-violet-300'
                  }`}>
                  {cta.replace('_', ' ')}
                </button>
              ))}
            </div>
          </InputField>
        </div>
      </SectionCard>
    </div>
  );

  const platformInfo = PLATFORMS.find(p => p.id === platform);
  const objectiveInfo = OBJECTIVES.find(o => o.value === objective);
  const configured = platform ? platformConfigured(platform) : false;

  const renderStep5 = () => (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Platform', value: platformInfo?.label || '—', color: platformInfo?.color || '#888' },
          { label: 'Objective', value: objectiveInfo?.label || '—', color: '#8B5CF6' },
          { label: 'Budget', value: budgetAmount ? `₹${Number(budgetAmount).toLocaleString('en-IN')} / ${budgetType === 'DAILY' ? 'day' : 'total'}` : '—', color: '#059669' },
          { label: 'Duration', value: startDate ? `${startDate}${endDate ? ` → ${endDate}` : ' (ongoing)'}` : 'Starts immediately', color: '#F59E0B' },
        ].map(item => (
          <div key={item.label} className="bg-white border border-black/6 rounded-[14px] p-4">
            <p className="text-[10px] font-bold text-[#999] uppercase tracking-wide mb-1">{item.label}</p>
            <p className="text-[13px] font-extrabold text-[#1A1A1A]" style={{ color: item.color }}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Targeting Summary */}
      <div className="bg-white border border-black/6 rounded-[14px] p-5">
        <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-3">Targeting Summary</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-[12px]">
          <div><span className="text-[#999]">Age:</span> <span className="font-bold text-[#1A1A1A]">{ageMin}–{ageMax}</span></div>
          <div><span className="text-[#999]">Gender:</span> <span className="font-bold text-[#1A1A1A]">{genders.length ? genders.join(', ') : 'All'}</span></div>
          <div><span className="text-[#999]">Locations:</span> <span className="font-bold text-[#1A1A1A]">{locations.length ? locations.join(', ') : 'All'}</span></div>
          <div><span className="text-[#999]">Interests:</span> <span className="font-bold text-[#1A1A1A]">{interests.length ? interests.join(', ') : 'None set'}</span></div>
          {platform === 'GOOGLE' && <div><span className="text-[#999]">Keywords:</span> <span className="font-bold text-[#1A1A1A]">{keywords.length ? `${keywords.length} keywords` : 'None set'}</span></div>}
        </div>
      </div>

      {/* Ad Creative Preview */}
      <div className="bg-white border border-black/6 rounded-[14px] p-5">
        <p className="text-[11px] font-black text-[#888] uppercase tracking-wider mb-3">Ad Creative Preview</p>
        <div className="max-w-sm border border-black/10 rounded-[12px] overflow-hidden shadow-md">
          {imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Ad" className="w-full object-cover h-40"
              onError={(e) => { (e.target as any).style.display = 'none'; }} />
          )}
          <div className="p-4 bg-white">
            <p className="text-[11px] text-[#999] mb-1">{destinationUrl || 'yourdomain.com'}</p>
            <p className="text-[15px] font-extrabold text-[#1A1A1A]">{headline || 'Your Ad Headline'}</p>
            <p className="text-[12px] text-[#666] mt-1 line-clamp-2">{adDescription || primaryText || 'Your ad description will appear here.'}</p>
            <div className="mt-3 px-4 py-2 rounded-[6px] text-center text-[12px] font-bold text-white w-fit"
              style={{ background: platformInfo?.color || '#8B5CF6' }}>
              {ctaButton.replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>

      {/* Connector Status */}
      {!configured && (
        <div className="bg-amber-50 border border-amber-200 rounded-[14px] p-4 flex items-start gap-3">
          <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-[13px] font-bold text-amber-800">{platformInfo?.label} connector not configured</p>
            <p className="text-[12px] text-amber-700 mt-0.5">
              You can save as a Draft now and push the campaign live once you configure the connector in{' '}
              <button onClick={() => router.push('/settings?tab=connectors')} className="underline font-bold">Settings → Connectors</button>.
            </p>
          </div>
        </div>
      )}
    </div>
  );

  const renderStepContent = () => {
    switch (step) {
      case 0: return renderStep1();
      case 1: return renderStep2();
      case 2: return renderStep3();
      case 3: return renderStep4();
      case 4: return renderStep5();
      default: return null;
    }
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Back */}
        <button
          onClick={() => step > 0 ? setStep(s => s - 1) : router.push('/marketing/campaigns/new')}
          className="flex items-center gap-2 text-xs font-semibold text-[#888] hover:text-[#1A1A1A] mb-8 transition-colors group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          {step > 0 ? 'Previous Step' : 'Back to Campaign Type'}
        </button>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-[12px] bg-violet-50 flex items-center justify-center">
              <Megaphone size={20} className="text-violet-600" />
            </div>
            <div>
              <h1 className="text-[22px] font-extrabold text-[#1A1A1A] tracking-tight">New Paid Ads Campaign</h1>
              <p className="text-[12px] text-[#888]">Step {step + 1} of {steps.length} — {steps[step].name}</p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="flex items-start mb-8 relative">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const done = i < step;
            const active = i === step;
            return (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center gap-1.5 flex-1 min-w-0">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 shrink-0 ${
                    done ? 'bg-violet-600 text-white' : active ? 'bg-[#1A1A1A] text-white' : 'bg-[#F5F1EB] text-[#BBB] border border-black/8'
                  }`}>
                    {done ? <Check size={15} strokeWidth={2.5} /> : <Icon size={15} />}
                  </div>
                  <span className={`text-[9px] font-bold text-center leading-tight hidden md:block ${active ? 'text-[#1A1A1A]' : done ? 'text-violet-600' : 'text-[#BBB]'}`}>
                    {s.name}
                  </span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`flex-1 h-[2px] mt-4 mx-1 rounded-full transition-all duration-500 ${done ? 'bg-violet-600' : 'bg-[#E5E0D8]'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-5 flex items-center gap-3 bg-red-50 border border-red-100 rounded-[12px] px-4 py-3">
            <AlertCircle size={16} className="text-red-500 shrink-0" />
            <p className="text-[13px] text-red-700 font-semibold">{error}</p>
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600"><X size={14} /></button>
          </div>
        )}

        {/* Step Content */}
        {renderStepContent()}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-black/6">
          <button
            onClick={() => step > 0 ? setStep(s => s - 1) : router.push('/marketing/campaigns/new')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] border border-black/10 text-[13px] font-bold text-[#555] hover:bg-[#F9F7F4] transition-colors"
          >
            <ArrowLeft size={14} /> Back
          </button>

          <div className="flex gap-3">
            {step === steps.length - 1 ? (
              <>
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={submitting}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-[10px] border border-black/10 text-[13px] font-bold text-[#555] hover:bg-[#F9F7F4] transition-colors disabled:opacity-50"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : null}
                  Save as Draft
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={submitting || !configured}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-[10px] bg-violet-600 hover:bg-violet-700 text-white text-[13px] font-bold transition-all disabled:opacity-50 shadow-lg shadow-violet-200"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                  {configured ? 'Launch Campaign' : 'Save & Push Later'}
                </button>
              </>
            ) : (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 rounded-[10px] bg-[#1A1A1A] hover:bg-[#333] text-white text-[13px] font-bold transition-all"
              >
                Continue <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
