'use client';

import React from 'react';
import { Users, RefreshCw, Loader2 } from 'lucide-react';

interface AudienceFilters {
  city:       string;
  stage:      string;
  tag:        string;
  leadSource: string;
  programId:  string;
  assignedId: string;
}

interface AudienceBuilderProps {
  filters:        AudienceFilters;
  onFiltersChange: (f: AudienceFilters) => void;
  programs?:      { id: string; name: string }[];
  users?:         { id: string; name: string }[];
}

const STAGES = ['NEW', 'CONTACTED', 'QUALIFIED', 'DEMO', 'PROPOSAL', 'NEGOTIATION', 'ADMISSION_CONFIRMED', 'LOST'];
const LEAD_SOURCES = ['META', 'GOOGLE', 'ORGANIC', 'REFERRAL', 'WALK_IN', 'OTHER'];

const inputCls = 'w-full bg-[#F9F7F4] border border-black/8 rounded-[8px] px-3 py-2 text-[13px] text-[#1A1A1A] outline-none focus:border-black/20 focus:ring-2 focus:ring-black/5 transition-all placeholder:text-[#BBB]';
const labelCls = 'block text-[10px] font-bold text-[#888] uppercase tracking-wider mb-1';

export default function AudienceBuilder({
  filters,
  onFiltersChange,
  programs = [],
  users    = [],
}: AudienceBuilderProps) {
  const [previewCount, setPreviewCount] = React.useState<number | null>(null);
  const [previewing,   setPreviewing]   = React.useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  const set = (key: keyof AudienceFilters, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
    setPreviewCount(null);
  };

  const handlePreview = async () => {
    setPreviewing(true);
    try {
      const token = localStorage.getItem('centracrm_token');
      const res   = await fetch(`${apiUrl}/marketing/audience/preview`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify(filters),
      });
      if (res.ok) {
        const json = await res.json();
        setPreviewCount(json.count);
      }
    } catch { /* silent */ } finally {
      setPreviewing(false);
    }
  };

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Active filter badge */}
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-[#888] uppercase tracking-wide">
          Segment Filters
          {activeFilterCount > 0 && (
            <span className="ml-2 bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full">
              {activeFilterCount} active
            </span>
          )}
        </p>
        {activeFilterCount > 0 && (
          <button
            onClick={() => onFiltersChange({ city: '', stage: '', tag: '', leadSource: '', programId: '', assignedId: '' })}
            className="text-[11px] font-semibold text-[#999] hover:text-[#1A1A1A] transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* City */}
        <div>
          <label className={labelCls}>City / Location</label>
          <input
            type="text"
            placeholder="e.g. Mumbai"
            value={filters.city}
            onChange={(e) => set('city', e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Tag */}
        <div>
          <label className={labelCls}>Lead Tag</label>
          <input
            type="text"
            placeholder="e.g. HOT"
            value={filters.tag}
            onChange={(e) => set('tag', e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Stage */}
        <div>
          <label className={labelCls}>Stage</label>
          <select value={filters.stage} onChange={(e) => set('stage', e.target.value)} className={inputCls}>
            <option value="">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        </div>

        {/* Lead Source */}
        <div>
          <label className={labelCls}>Lead Source</label>
          <select value={filters.leadSource} onChange={(e) => set('leadSource', e.target.value)} className={inputCls}>
            <option value="">All Sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Program */}
        {programs.length > 0 && (
          <div>
            <label className={labelCls}>Interested Program</label>
            <select value={filters.programId} onChange={(e) => set('programId', e.target.value)} className={inputCls}>
              <option value="">All Programs</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Assigned Counselor */}
        {users.length > 0 && (
          <div>
            <label className={labelCls}>Assigned Counselor</label>
            <select value={filters.assignedId} onChange={(e) => set('assignedId', e.target.value)} className={inputCls}>
              <option value="">All Counselors</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Preview Audience */}
      <div className="flex items-center gap-3 pt-1">
        <button
          onClick={handlePreview}
          disabled={previewing}
          className="flex items-center gap-2 px-4 py-2 text-[12px] font-bold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-[8px] transition-colors"
        >
          {previewing ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <RefreshCw size={13} />
          )}
          Preview Audience
        </button>

        {previewCount !== null && (
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-emerald-700">
            <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center">
              <Users size={11} />
            </div>
            <span>{previewCount.toLocaleString('en-IN')} leads match</span>
          </div>
        )}
      </div>
    </div>
  );
}
