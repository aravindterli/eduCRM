'use client';

import React from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  useTemplateStore,
  Template,
  TemplateChannel,
  TemplateStatus,
  PREDEFINED_CATEGORIES,
  PREDEFINED_TAGS,
} from '@/store/useTemplateStore';
import {
  Mail,
  MessageSquare,
  Smartphone,
  Plus,
  Eye,
  Edit2,
  Copy,
  Archive,
  Trash2,
  X,
  LayoutGrid,
  List,
  Filter,
  ArrowUpDown,
  Send,
  ChevronRight,
  Tag,
  Search,
  Folder,
  Hash,
  MessageCircle,
  UserPlus,
  Building2,
  Headphones,
  Megaphone,
  CreditCard,
  RefreshCw,
  FileText,
  Bell,
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const CHANNEL_CONFIG: Record<TemplateChannel, { label: string; bg: string; text: string; icon: React.ElementType }> = {
  EMAIL: { label: 'Email', bg: '#FFF3E8', text: '#C2682A', icon: Mail },
  SMS: { label: 'SMS', bg: '#E8F0FF', text: '#2A54C2', icon: Smartphone },
  WHATSAPP: { label: 'WhatsApp', bg: '#E8F8EE', text: '#1E7A45', icon: MessageCircle },
  DOCUMENT: { label: 'Document', bg: '#F3E8FF', text: '#7E22CE', icon: FileText },
  INTERNAL: { label: 'In-App', bg: '#F5F3FF', text: '#6D28D9', icon: Bell },
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Onboarding: UserPlus,
  Sales: Building2,
  Support: Headphones,
  Marketing: Megaphone,
  Finance: CreditCard,
  Renewal: RefreshCw,
};

const STATUS_CONFIG: Record<TemplateStatus, { label: string; bg: string; text: string }> = {
  APPROVED: { label: 'Approved', bg: '#ECFDF5', text: '#15803D' },
  PENDING_APPROVAL: { label: 'Pending', bg: '#FFFBEB', text: '#B45309' },
  DRAFT: { label: 'Draft', bg: '#F5F1EB', text: '#6B6B6B' },
  ARCHIVED: { label: 'Archived', bg: '#FEF2F2', text: '#DC2626' },
};

// ─── Channel Thumbnail ────────────────────────────────────────────────────────

const ChannelThumbnail = ({ template }: { template: Template }) => {
  if (template.channel === 'EMAIL') {
    return (
      <div className="w-full h-full flex flex-col justify-center gap-2 px-4 py-3">
        <div className="h-2 bg-[#1A1A1A]/10 rounded-full w-4/5" />
        <div className="h-2 bg-[#1A1A1A]/8 rounded-full w-full" />
        <div className="h-2 bg-[#1A1A1A]/8 rounded-full w-3/4" />
        <div className="h-2 bg-[#1A1A1A]/8 rounded-full w-full" />
        <div className="h-2 bg-[#1A1A1A]/5 rounded-full w-1/2" />
      </div>
    );
  }
  return (
    <div className="w-full h-full flex items-center px-4 py-3">
      <p className="text-xs text-[#1A1A1A]/60 leading-relaxed line-clamp-4 font-normal">
        {template.content || 'No content yet…'}
      </p>
    </div>
  );
};

// ─── Template Card ────────────────────────────────────────────────────────────

interface TemplateCardProps {
  template: Template;
  onPreview: (t: Template) => void;
  onEdit: (t: Template) => void;
  onDuplicate: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
  onViewSends: (t: Template) => void;
}

const TemplateCard = ({ template, onPreview, onEdit, onDuplicate, onArchive, onDelete, onViewSends }: TemplateCardProps) => {
  const ch = CHANNEL_CONFIG[template.channel];
  const st = STATUS_CONFIG[template.status];
  const ChIcon = ch.icon;
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      className="relative w-full max-w-[320px] bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:shadow-[0_8px_32px_-4px_rgba(26,26,26,0.12)] hover:-translate-y-0.5 cursor-pointer group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Thumbnail Area */}
      <div
        className="relative h-28 shrink-0 overflow-hidden"
        style={{ backgroundColor: ch.bg + '60' }}
        onClick={() => onPreview(template)}
      >
        {/* Channel Badge */}
        <span
          className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
          style={{ backgroundColor: ch.bg, color: ch.text }}
        >
          <ChIcon size={10} />
          {ch.label}
        </span>

        <ChannelThumbnail template={template} />

        {/* Hover overlay with action buttons */}
        <div
          className={`absolute inset-0 flex items-center justify-center gap-2 bg-[#F5F1EB]/80 backdrop-blur-[3px] transition-opacity duration-150 ${hovered ? 'opacity-100' : 'opacity-0'
            }`}
        >
          <button
            onClick={(e) => { e.stopPropagation(); onPreview(template); }}
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            title="Preview"
          >
            <Eye size={14} className="text-[#1A1A1A]" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(template); }}
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            title="Edit"
          >
            <Edit2 size={14} className="text-[#1A1A1A]" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(template.id); }}
            className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            title="Duplicate"
          >
            <Copy size={14} className="text-[#1A1A1A]" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(template.id); }}
            className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center shadow-md hover:scale-105 transition-transform"
            title="Delete"
          >
            <Trash2 size={14} className="text-red-500" />
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3 flex flex-col gap-1.5 flex-1" onClick={() => onEdit(template)}>
        <h3 className="text-sm font-bold text-[#1A1A1A] truncate leading-tight">{template.name}</h3>

        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Status Badge */}
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: st.bg, color: st.text }}
          >
            {st.label}
          </span>

          {/* Version & Category */}
          {(template.version || template.category) && (
            <span className="text-[10px] text-[#1A1A1A]/40 font-medium">
              {template.version ? `v${template.version}` : ''}
              {template.version && template.category ? ' · ' : ''}
              {template.category || ''}
            </span>
          )}
        </div>

        {/* Usage Count */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            onViewSends(template);
          }}
          className="flex items-center gap-1 mt-auto pt-1 group/sent hover:opacity-80"
        >
          <Send size={10} className="text-[#1A1A1A]/30 shrink-0 group-hover/sent:text-[#1A1A1A] transition-colors" />
          <span className="text-[10px] text-[#1A1A1A]/40 font-medium underline decoration-dotted group-hover/sent:text-[#1A1A1A] transition-colors">
            {template.usageCount.toLocaleString()} sent
          </span>
        </div>
      </div>
    </div>
  );
};

// ─── New Template CTA Card ────────────────────────────────────────────────────

const NewTemplateCard = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    className="w-full max-w-[320px] bg-transparent border-2 border-dashed border-[rgba(26,26,26,0.15)] rounded-2xl flex flex-col items-center justify-center gap-2 p-6 h-full min-h-[200px] hover:border-[#1A1A1A]/30 hover:bg-[rgba(26,26,26,0.02)] transition-all duration-200 group"
  >
    <div className="w-10 h-10 rounded-xl border-2 border-dashed border-[rgba(26,26,26,0.2)] flex items-center justify-center group-hover:border-[#1A1A1A]/40 transition-colors">
      <Plus size={18} className="text-[#1A1A1A]/30 group-hover:text-[#1A1A1A]/50 transition-colors" />
    </div>
    <span className="text-xs font-semibold text-[#1A1A1A]/40 group-hover:text-[#1A1A1A]/60 transition-colors">
      New template ↗
    </span>
  </button>
);

// ─── Template Editor Drawer ───────────────────────────────────────────────────

interface EditorDrawerProps {
  open: boolean;
  template: Partial<Template> | null;
  onClose: () => void;
  onSave: (data: any) => void;
  loading: boolean;
}

const EditorDrawer = ({ open, template, onClose, onSave, loading }: EditorDrawerProps) => {
  const isEdit = !!(template?.id);
  const [form, setForm] = React.useState({
    name: '',
    channel: 'EMAIL' as TemplateChannel,
    category: '',
    tags: [] as string[],
    subject: '',
    content: '',
    status: 'DRAFT' as TemplateStatus,
    hasLetterhead: false,
    letterheadHeader: '',
    letterheadFooter: '',
  });

  React.useEffect(() => {
    if (template) {
      setForm({
        name: template.name || '',
        channel: template.channel || 'EMAIL',
        category: template.category || '',
        tags: template.tags || [],
        subject: template.subject || '',
        content: template.content || '',
        status: template.status || 'DRAFT',
        hasLetterhead: !!template.hasLetterhead,
        letterheadHeader: template.letterheadHeader || '',
        letterheadFooter: template.letterheadFooter || '',
      });
    } else {
      setForm({
        name: '',
        channel: 'EMAIL',
        category: '',
        tags: [],
        subject: '',
        content: '',
        status: 'DRAFT',
        hasLetterhead: false,
        letterheadHeader: '',
        letterheadFooter: '',
      });
    }
  }, [template, open]);

  const toggleTag = (tag: string) => {
    setForm((f) => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter((t) => t !== tag) : [...f.tags, tag],
    }));
  };

  const handleSave = (status: TemplateStatus) => {
    onSave({ ...form, status });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-[#1A1A1A]/20 backdrop-blur-sm z-40 transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      {/* Drawer */}
      <div
        className={`fixed right-0 top-0 h-screen w-[500px] bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Header */}
        <div className="h-16 border-b border-[rgba(26,26,26,0.08)] px-6 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-sm font-bold text-[#1A1A1A]">{isEdit ? 'Edit Template' : 'New Template'}</h2>
            <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold mt-0.5">
              {isEdit ? 'Update existing template' : 'Create a new template'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1A1A1A]/40 hover:bg-[rgba(26,26,26,0.06)] hover:text-[#1A1A1A] transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Template Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Welcome Onboarding Email"
              className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.1)] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/30 focus:bg-white transition-all"
            />
          </div>

          {/* Channel + Category Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Channel</label>
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value as TemplateChannel })}
                className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.1)] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]/30 focus:bg-white transition-all"
              >
                <option value="EMAIL">Email</option>
                <option value="SMS">SMS</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="DOCUMENT">Document</option>
                <option value="INTERNAL">In-App</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.1)] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]/30 focus:bg-white transition-all"
              >
                <option value="">No category</option>
                {PREDEFINED_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Letterhead Configuration (Document only) */}
          {form.channel === 'DOCUMENT' && (
            <div className="space-y-4 border border-[rgba(26,26,26,0.08)] bg-[#F9F7F4] rounded-xl p-4 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/60">Include Letterhead</label>
                  <p className="text-[9px] text-[#1A1A1A]/40 mt-0.5">Toggle to show custom header & footer</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, hasLetterhead: !form.hasLetterhead })}
                  className={`w-10 h-6 flex items-center rounded-full p-1 transition-all duration-200 ${
                    form.hasLetterhead ? 'bg-[#1A1A1A]' : 'bg-[rgba(26,26,26,0.15)]'
                  }`}
                >
                  <div
                    className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                      form.hasLetterhead ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {form.hasLetterhead && (
                <div className="space-y-3 pt-3 border-t border-[rgba(26,26,26,0.06)] animate-in fade-in duration-200">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Letterhead Header Text</label>
                    <textarea
                      rows={3}
                      value={form.letterheadHeader}
                      onChange={(e) => setForm({ ...form, letterheadHeader: e.target.value })}
                      placeholder="e.g. CENTRA UNIVERSITY ADMISSIONS OFFICE&#10;123 Academic Block, Campus Blvd"
                      className="w-full bg-white border border-[rgba(26,26,26,0.1)] rounded-lg px-3 py-2 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/30 transition-all resize-none font-sans"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Letterhead Footer Text</label>
                    <textarea
                      rows={2}
                      value={form.letterheadFooter}
                      onChange={(e) => setForm({ ...form, letterheadFooter: e.target.value })}
                      placeholder="e.g. Terms and conditions apply. Contact admissions@centra.edu"
                      className="w-full bg-white border border-[rgba(26,26,26,0.1)] rounded-lg px-3 py-2 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/30 transition-all resize-none font-sans"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Subject (Email only) */}
          {form.channel === 'EMAIL' && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Email Subject</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Enter email subject line…"
                className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.1)] rounded-xl px-4 py-2.5 text-sm text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/30 focus:bg-white transition-all"
              />
            </div>
          )}

          {/* Content */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">
                {form.channel === 'EMAIL' ? 'Email Body' : 'Message Content'}
              </label>
              <span className="text-[10px] text-[#1A1A1A]/30 font-medium">
                Use {'{{variableName}}'} for dynamic variables
              </span>
            </div>
            <textarea
              rows={form.channel === 'EMAIL' ? 10 : 6}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder={
                form.channel === 'EMAIL'
                  ? 'Hi {{studentName}},\n\nWelcome to {{institutionName}}! We are thrilled…'
                  : form.channel === 'SMS'
                    ? 'Hi {{name}}, your appointment is confirmed for {{date}}. Reply STOP to opt out.'
                    : 'Hi {{name}}! 👋 Your demo is confirmed for {{date}}. Reply YES to confirm.'
              }
              className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.1)] rounded-xl px-4 py-3 text-sm text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/30 focus:bg-white transition-all resize-none font-mono"
            />
            {form.channel !== 'EMAIL' ? (
              <p className="text-[10px] text-[#1A1A1A]/40 text-right">
                {form.content.length} characters
                {form.channel === 'SMS' && form.content.length > 160 && (
                  <span className="text-amber-600 ml-1">· {Math.ceil(form.content.length / 160)} SMS parts</span>
                )}
              </p>
            ) : (
              <p className="text-[10px] text-[#1A1A1A]/40 leading-relaxed">
                ℹ️ Any raw link (e.g., <code>https://example.com</code>) you include will be automatically converted to a styled, clickable, and tracked link.
              </p>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1A]/50">Tags</label>
            <div className="flex flex-wrap gap-2">
              {PREDEFINED_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${form.tags.includes(tag)
                    ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                    : 'bg-transparent text-[#1A1A1A]/50 border-[rgba(26,26,26,0.15)] hover:border-[#1A1A1A]/30 hover:text-[#1A1A1A]/70'
                    }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Variable & Link Helpers */}
          <div className="bg-[#F9F7F4] rounded-xl p-4 border border-[rgba(26,26,26,0.06)] space-y-4">
            <div>
              <p className="text-[11px] font-bold text-[#1A1A1A]/50 uppercase tracking-wider mb-2">Available Variables</p>
              <div className="flex flex-wrap gap-1.5">
                {['{{name}}', '{{email}}', '{{phone}}', '{{date}}', '{{programName}}', '{{institutionName}}'].map((v) => (
                  <code
                    key={v}
                    className="text-[10px] bg-white border border-[rgba(26,26,26,0.1)] rounded-md px-2 py-0.5 text-[#C2682A] font-mono cursor-pointer hover:bg-[#FFF3E8] transition-colors"
                    onClick={() => setForm((f) => ({ ...f, content: f.content + v }))}
                  >
                    {v}
                  </code>
                ))}
              </div>
            </div>

            {form.channel === 'EMAIL' && (
              <div>
                <p className="text-[11px] font-bold text-[#1A1A1A]/50 uppercase tracking-wider mb-2">Insert Elements</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({
                      ...f,
                      content: f.content + '<a href="https://example.com" style="color: #6366F1; text-decoration: underline;">Click Here</a>'
                    }))}
                    className="text-[10px] bg-white border border-[rgba(26,26,26,0.15)] rounded-md px-2.5 py-1 text-[#1A1A1A]/75 font-semibold hover:bg-gray-50 hover:text-black transition-colors"
                  >
                    🔗 Text Link
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({
                      ...f,
                      content: f.content + '<a href="https://example.com" style="display: inline-block; background-color: #1A1A1A; color: #ffffff; padding: 10px 20px; text-decoration: none; border-radius: 8px; font-weight: bold;">Click Here</a>'
                    }))}
                    className="text-[10px] bg-white border border-[rgba(26,26,26,0.15)] rounded-md px-2.5 py-1 text-[#1A1A1A]/75 font-semibold hover:bg-gray-50 hover:text-black transition-colors"
                  >
                    🔳 Styled Button
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-[rgba(26,26,26,0.08)] px-6 py-4 shrink-0 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-bold text-[#1A1A1A]/50 hover:text-[#1A1A1A] transition-colors"
          >
            Cancel
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleSave('DRAFT')}
              disabled={loading || !form.name || !form.content}
              className="px-4 py-2 text-sm font-bold rounded-xl border border-[rgba(26,26,26,0.15)] text-[#1A1A1A]/70 hover:bg-[rgba(26,26,26,0.04)] disabled:opacity-40 transition-all"
            >
              Save as Draft
            </button>
            <button
              onClick={() => handleSave('APPROVED')}
              disabled={loading || !form.name || !form.content}
              className="px-5 py-2 text-sm font-bold rounded-xl bg-[#1A1A1A] text-white hover:bg-[#333] disabled:opacity-40 transition-all"
            >
              {loading ? 'Saving…' : isEdit ? 'Update' : 'Save Template'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── Preview Modal ─────────────────────────────────────────────────────────────

const PreviewModal = ({ template, onClose }: { template: Template; onClose: () => void }) => {
  const ch = CHANNEL_CONFIG[template.channel];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#1A1A1A]/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 border-b border-[rgba(26,26,26,0.08)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
              style={{ backgroundColor: ch.bg, color: ch.text }}
            >
              {React.createElement(ch.icon, { size: 12 })}
              {ch.label}
            </span>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1A]">{template.name}</h2>
              <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-wider font-bold">
                {ch.label} Preview
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#1A1A1A]/40 hover:bg-[rgba(26,26,26,0.06)] hover:text-[#1A1A1A] transition-all"
          >
            <X size={16} />
          </button>
        </div>

        {/* Preview Body */}
        <div className="flex-1 overflow-y-auto p-8 bg-[#F9F7F4] flex items-start justify-center">
          {template.channel === 'DOCUMENT' ? (
            /* Document A4 Sheet Frame */
            <div className="w-full max-w-lg bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl shadow-xl p-8 flex flex-col min-h-[550px] relative font-sans">
              {template.hasLetterhead && template.letterheadHeader && (
                <div className="text-center pb-4 mb-5 border-b-2 border-[#1A1A1A]/80 text-[#1A1A1A]">
                  <p className="text-[10px] font-bold uppercase tracking-wider whitespace-pre-wrap leading-relaxed">
                    {template.letterheadHeader}
                  </p>
                </div>
              )}

              <div className="flex-1">
                <p className="text-[10px] text-right text-[#1A1A1A]/40 mb-4">
                  Date: {new Date().toLocaleDateString()}
                </p>
                <p className="text-xs text-[#1A1A1A] leading-relaxed whitespace-pre-wrap font-sans">
                  {(template.content || '').replace(/\{\{(\w+)\}\}/g, '[$1]')}
                </p>
              </div>

              {template.hasLetterhead && template.letterheadFooter && (
                <div className="mt-10 pt-4 border-t border-[rgba(26,26,26,0.08)] text-center text-[#1A1A1A]/45">
                  <p className="text-[9px] font-semibold italic whitespace-pre-wrap leading-relaxed">
                    {template.letterheadFooter}
                  </p>
                </div>
              )}
            </div>
          ) : template.channel === 'EMAIL' ? (
            /* Email Frame */
            <div className="w-full max-w-lg bg-white rounded-2xl border border-[rgba(26,26,26,0.08)] overflow-hidden shadow-lg">
              <div className="bg-[#F9F7F4] p-6 border-b border-[rgba(26,26,26,0.08)]">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#1A1A1A]/40 mb-2">CentraCRM</p>
                <h1 className="text-xl font-bold text-[#1A1A1A] leading-tight">
                  {template.subject || 'Your Message'}
                </h1>
              </div>
              <div className="p-8">
                <p className="text-sm text-[#1A1A1A]/70 leading-relaxed whitespace-pre-wrap">
                  {(template.content || '').replace(/\{\{(\w+)\}\}/g, '[$1]')}
                </p>
                <div className="mt-10 pt-6 border-t border-[rgba(26,26,26,0.08)] flex justify-between items-center">
                  <p className="text-[10px] text-[#1A1A1A]/30 font-bold uppercase tracking-widest">
                    © 2026 CentraCRM
                  </p>
                  <div className="flex gap-3">
                    <Mail size={14} className="text-[#1A1A1A]/20" />
                    <MessageSquare size={14} className="text-[#1A1A1A]/20" />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Phone Frame (SMS / WhatsApp) */
            <div className="w-[280px] h-[520px] bg-[#1A1A1A] rounded-[40px] border-[8px] border-[#333] shadow-2xl relative overflow-hidden flex flex-col">
              {/* Status bar */}
              <div className="bg-[#1A1A1A] px-6 pt-4 pb-1 flex justify-between items-center">
                <div className="w-16 h-4 bg-[#333] rounded-full" />
                <div className="flex gap-1">
                  <div className="w-3 h-1 bg-white/20 rounded" />
                  <div className="w-3 h-1 bg-white/20 rounded" />
                </div>
              </div>

              {/* Chat Header */}
              <div
                className="px-4 py-3 flex items-center gap-3 border-b border-white/10"
                style={{
                  background: template.channel === 'WHATSAPP' ? '#075E54' : '#1A1A1A',
                }}
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs text-white">
                  C
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    {template.channel === 'WHATSAPP' ? 'CentraCRM' : 'CentraCRM SMS'}
                  </p>
                  <p className="text-[9px] text-white/50">
                    {template.channel === 'WHATSAPP' ? 'Online' : 'Delivered'}
                  </p>
                </div>
              </div>

              {/* Chat Body */}
              <div
                className="flex-1 p-4 overflow-y-auto flex flex-col justify-end"
                style={{ backgroundColor: template.channel === 'WHATSAPP' ? '#0B141A' : '#F9F7F4' }}
              >
                {template.channel === 'WHATSAPP' && (
                  <div className="text-center mb-3">
                    <span className="text-[9px] bg-white/10 text-white/50 px-2 py-0.5 rounded font-bold uppercase tracking-widest">
                      Today
                    </span>
                  </div>
                )}
                <div
                  className="max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed shadow-sm"
                  style={{
                    backgroundColor: template.channel === 'WHATSAPP' ? '#005C4B' : '#1A1A1A',
                    color: 'white',
                    borderBottomLeftRadius: '4px',
                  }}
                >
                  {(template.content || '').replace(/\{\{(\w+)\}\}/g, '[$1]')}
                  <div className="text-[9px] text-white/40 mt-1 text-right">16:16 ✓✓</div>
                </div>
              </div>

              {/* Input bar */}
              <div
                className="px-3 py-2 flex items-center gap-2 border-t border-white/10"
                style={{ backgroundColor: template.channel === 'WHATSAPP' ? '#1F2C33' : '#1A1A1A' }}
              >
                <div className="flex-1 h-7 bg-white/10 rounded-full" />
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: template.channel === 'WHATSAPP' ? '#00A884' : '#333' }}
                >
                  <Send size={12} className="text-white" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Sends History Modal ───────────────────────────────────────────────────────

interface SendsModalProps {
  open: boolean;
  template: Template | null;
  onClose: () => void;
  fetchSends: (id: string) => Promise<any[]>;
}

const SendsModal = ({ open, template, onClose, fetchSends }: SendsModalProps) => {
  const [sends, setSends] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (open && template?.id) {
      setLoading(true);
      fetchSends(template.id).then((data) => {
        setSends(data);
        setLoading(false);
      });
    } else {
      setSends([]);
    }
  }, [open, template, fetchSends]);

  if (!open || !template) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-[#1A1A1A]/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[80vh] border border-[rgba(26,26,26,0.08)] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[rgba(26,26,26,0.06)] flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-[#1A1A1A]">Sent History</h3>
            <p className="text-[10px] text-[#1A1A1A]/40 font-semibold mt-0.5">Template: {template.name}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-[rgba(26,26,26,0.05)] text-[#1A1A1A]/40 hover:text-[#1A1A1A] transition-all"
          >
            <X size={14} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 min-h-[180px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <div className="w-5 h-5 border-2 border-[#1A1A1A]/10 border-t-[#1A1A1A] rounded-full animate-spin" />
              <span className="text-[10px] font-semibold text-[#1A1A1A]/30 animate-pulse">Loading sent list…</span>
            </div>
          ) : sends.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-9 h-9 rounded-full bg-[rgba(26,26,26,0.03)] flex items-center justify-center text-[#1A1A1A]/20 mb-3">
                <Send size={15} />
              </div>
              <p className="text-xs font-bold text-[#1A1A1A]/45">No records found</p>
              <p className="text-[10px] text-[#1A1A1A]/30 mt-0.5">This template has not been sent to any leads yet.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {sends.map((log) => {
                const date = new Date(log.timestamp).toLocaleString();
                const leadName = log.lead?.name || 'Unknown Lead';
                const leadPhone = log.lead?.phone;
                const leadEmail = log.lead?.email;
                const statusColor = log.status === 'SENT' ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50';

                return (
                  <div key={log.id} className="flex items-center justify-between p-3 border border-[rgba(26,26,26,0.06)] rounded-xl hover:bg-[rgba(26,26,26,0.01)] transition-colors">
                    <div className="min-w-0 pr-4">
                      <p className="text-xs font-bold text-[#1A1A1A] truncate">{leadName}</p>
                      <p className="text-[9px] text-[#1A1A1A]/45 mt-0.5 truncate">
                        {leadPhone || leadEmail || 'No contact info'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${statusColor}`}>
                        {log.status}
                      </span>
                      <p className="text-[9px] text-[#1A1A1A]/30 mt-1">{date}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Page Component ──────────────────────────────────────────────────────

const STATUS_TABS: Array<{ key: string; label: string; countKey?: 'all' | 'approved' | 'pending' | 'drafts' | 'archived' }> = [
  { key: 'ALL', label: 'All', countKey: 'all' },
  { key: 'APPROVED', label: 'Approved', countKey: 'approved' },
  { key: 'PENDING_APPROVAL', label: 'Pending Approval', countKey: 'pending' },
  { key: 'DRAFT', label: 'Drafts', countKey: 'drafts' },
  { key: 'ARCHIVED', label: 'Archived', countKey: 'archived' },
];

export default function TemplatesPage() {
  const {
    templates,
    loading,
    activeChannel,
    activeStatus,
    activeCategory,
    activeTag,
    searchQuery,
    viewMode,
    setActiveChannel,
    setActiveStatus,
    setActiveCategory,
    setActiveTag,
    setSearchQuery,
    setViewMode,
    getFilteredTemplates,
    getCounts,
    fetchTemplates,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    duplicateTemplate,
    archiveTemplate,
    fetchTemplateSends,
  } = useTemplateStore();

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editingTemplate, setEditingTemplate] = React.useState<Partial<Template> | null>(null);
  const [previewTemplate, setPreviewTemplate] = React.useState<Template | null>(null);
  const [deleteConfirm, setDeleteConfirm] = React.useState<string | null>(null);
  const [sendsTemplate, setSendsTemplate] = React.useState<Template | null>(null);

  React.useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const filtered = getFilteredTemplates();
  const counts = getCounts();

  // Channel sidebar items
  const channelItems: Array<{ key: 'ALL' | TemplateChannel; label: string; icon: React.ElementType }> = [
    { key: 'ALL', label: 'All templates', icon: LayoutGrid },
    { key: 'EMAIL', label: 'Email', icon: Mail },
    { key: 'SMS', label: 'SMS', icon: Smartphone },
    { key: 'WHATSAPP', label: 'WhatsApp', icon: MessageSquare },
    { key: 'DOCUMENT', label: 'Document', icon: FileText },
  ];

  const channelCounts: Record<string, number> = {
    ALL: templates.length,
    EMAIL: templates.filter((t) => t.channel === 'EMAIL').length,
    SMS: templates.filter((t) => t.channel === 'SMS').length,
    WHATSAPP: templates.filter((t) => t.channel === 'WHATSAPP').length,
    DOCUMENT: templates.filter((t) => t.channel === 'DOCUMENT').length,
  };

  const handleOpenCreate = () => {
    setEditingTemplate(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (t: Template) => {
    setEditingTemplate(t);
    setDrawerOpen(true);
  };

  const handleSave = async (data: any) => {
    let success = false;
    if (editingTemplate?.id) {
      success = await updateTemplate(editingTemplate.id, data);
    } else {
      success = await createTemplate(data);
    }
    if (success) setDrawerOpen(false);
  };

  const handleDelete = async (id: string) => {
    await deleteTemplate(id);
    setDeleteConfirm(null);
  };

  return (
    <MainLayout>
      {/* ── Two-Panel Layout ── */}
      <div className="flex gap-0 -m-4 lg:-m-8 min-h-[calc(100vh-5rem)]">

        {/* ══ LEFT SUB-SIDEBAR ══ */}
        <aside className="w-56 shrink-0 bg-white border-r border-[rgba(26,26,26,0.08)] flex flex-col pt-6 sticky top-0 self-start overflow-y-auto">

          {/* Search */}
          <div className="px-4 mb-5">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#1A1A1A]/30" />
              <input
                type="text"
                placeholder="Search templates…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#F9F7F4] border border-[rgba(26,26,26,0.08)] rounded-xl pl-8 pr-3 py-2 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 focus:outline-none focus:border-[#1A1A1A]/20 transition-all"
              />
            </div>
          </div>

          {/* CHANNELS */}
          <div className="mb-5">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A1A1A]/30 mb-2 px-4">Channels</p>
            <div className="space-y-0.5">
              {channelItems.map(({ key, label, icon: Icon }) => {
                const active = activeChannel === key;
                // Pick icon tint per channel
                const iconColors: Record<string, { bg: string; color: string }> = {
                  ALL: { bg: 'rgba(26,26,26,0.07)', color: '#1A1A1A' },
                  EMAIL: { bg: '#FFF3E8', color: '#C2682A' },
                  SMS: { bg: '#E8F0FF', color: '#2A54C2' },
                  WHATSAPP: { bg: '#E8F8EE', color: '#1E7A45' },
                  DOCUMENT: { bg: '#F3E8FF', color: '#7E22CE' },
                };
                const tint = iconColors[key];
                return (
                  <div key={key} className="relative">
                    {/* Left-edge active indicator — matches main CRM sidebar pattern */}
                    {active && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[#1A1A1A] rounded-r-full" />
                    )}
                    <button
                      onClick={() => setActiveChannel(key)}
                      className={`w-full flex items-center justify-between pl-5 pr-3 py-1.5 text-left transition-all group ${active
                        ? 'text-[#1A1A1A]'
                        : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A]'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {/* Colored icon box — matches CRM sidebar icon pattern */}
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                        >
                          <Icon
                            size={14}
                            strokeWidth={2.4}
                            style={{ color: active ? tint.color : 'rgba(26,26,26,0.45)' }}
                          />
                        </div>
                        <span className={`text-xs ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
                      </div>
                      <span
                        className={`text-[10px] font-bold min-w-[20px] h-5 flex items-center justify-center px-1.5 rounded-full ${active
                          ? 'bg-[#1A1A1A] text-white'
                          : 'bg-[rgba(26,26,26,0.07)] text-[#1A1A1A]/50'
                          }`}
                      >
                        {channelCounts[key]}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CATEGORIES */}
          <div className="mb-5">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A1A1A]/30 mb-2 px-4">Categories</p>
            <div className="space-y-0.5 px-2">
              {PREDEFINED_CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                const categoryTemplates = templates.filter((t) => t.category === cat);
                const count = categoryTemplates.length;
                return (
                  <div key={cat} className="space-y-0.5">
                    <button
                      onClick={() => setActiveCategory(active ? 'ALL' : cat)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${active
                          ? 'bg-[#F5F1EB] text-[#1A1A1A]'
                          : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A] hover:bg-[rgba(26,26,26,0.03)]'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <ChevronRight
                          size={12}
                          strokeWidth={2.5}
                          className={`transition-all duration-200 shrink-0 ${active ? 'text-[#1A1A1A] rotate-90' : 'text-[#1A1A1A]/35'
                            }`}
                        />
                        <div className="w-5 h-5 flex items-center justify-center shrink-0">
                          {React.createElement(CATEGORY_ICONS[cat] || Folder, {
                            size: 14,
                            strokeWidth: 2.4,
                            style: { color: active ? '#1A1A1A' : 'rgba(26,26,26,0.45)' }
                          })}
                        </div>
                        <span className={`text-xs ${active ? 'font-bold' : 'font-semibold'}`}>{cat}</span>
                      </div>
                      {count > 0 && (
                        <span
                          className={`text-[10px] font-bold min-w-[18px] h-4 flex items-center justify-center px-1 rounded-full ${active
                              ? 'bg-[#1A1A1A]/10 text-[#1A1A1A]'
                              : 'bg-[rgba(26,26,26,0.06)] text-[#1A1A1A]/40'
                            }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                    {active && count > 0 && (
                      <div className="pl-6 pr-2 py-1 space-y-0.5 border-l border-[rgba(26,26,26,0.06)] ml-5 my-1">
                        {categoryTemplates.map((t) => {
                          const ChIcon = CHANNEL_CONFIG[t.channel]?.icon;
                          return (
                            <button
                              key={t.id}
                              onClick={() => {
                                setPreviewTemplate(t);
                              }}
                              className="w-full flex items-center gap-2 text-left text-[11px] text-[#1A1A1A]/60 hover:text-[#1A1A1A] py-1 px-2.5 rounded-lg hover:bg-[rgba(26,26,26,0.03)] transition-all truncate"
                              title={t.name}
                            >
                              {ChIcon && <ChIcon size={10} className="shrink-0 text-[#1A1A1A]/40" />}
                              <span className="truncate">{t.name}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TAGS */}
          <div className="px-4 pb-6">
            <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#1A1A1A]/30 mb-2.5 flex items-center gap-1.5">
              <Hash size={9} className="text-[#1A1A1A]/20" />
              Tags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PREDEFINED_TAGS.map((tag) => {
                const active = activeTag === tag;
                return (
                  <button
                    key={tag}
                    onClick={() => setActiveTag(active ? '' : tag)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border transition-all ${active
                      ? 'bg-[#F5F1EB] text-[#1A1A1A] border-[rgba(26,26,26,0.2)] shadow-sm'
                      : 'bg-transparent text-[#1A1A1A]/45 border-[rgba(26,26,26,0.12)] hover:border-[#1A1A1A]/25 hover:text-[#1A1A1A]/70 hover:bg-[rgba(26,26,26,0.03)]'
                      }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* ══ MAIN CONTENT ══ */}
        <div className="flex-1 min-w-0 flex flex-col p-6 lg:p-8">

          {/* ── Top Toolbar ── */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A] tracking-tight">Template Library</h1>
              <p className="text-[11px] text-[#1A1A1A]/40 font-medium mt-0.5">
                {filtered.length} template{filtered.length !== 1 ? 's' : ''} found
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center bg-white border border-[rgba(26,26,26,0.1)] rounded-xl p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${viewMode === 'grid' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
                    }`}
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${viewMode === 'list' ? 'bg-[#1A1A1A] text-white' : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
                    }`}
                >
                  <List size={14} />
                </button>
              </div>

              <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1A1A1A]/60 bg-white border border-[rgba(26,26,26,0.1)] rounded-xl hover:bg-[rgba(26,26,26,0.03)] hover:text-[#1A1A1A] transition-all">
                <Filter size={13} />
                Filter
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1A1A1A]/60 bg-white border border-[rgba(26,26,26,0.1)] rounded-xl hover:bg-[rgba(26,26,26,0.03)] hover:text-[#1A1A1A] transition-all">
                <ArrowUpDown size={13} />
                Sort
              </button>
              <button
                onClick={handleOpenCreate}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1A1A1A] rounded-xl hover:bg-[#333] transition-all shadow-sm shadow-[#1A1A1A]/10"
              >
                <Plus size={14} />
                New Template
              </button>
            </div>
          </div>

          {/* ── Status Tabs ── */}
          <div className="flex items-end gap-0 border-b border-[rgba(26,26,26,0.08)] mb-6">
            {STATUS_TABS.map((tab) => {
              const isActive = activeStatus === tab.key;
              const count = tab.countKey ? counts[tab.countKey] : counts.all;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveStatus(tab.key as any)}
                  className={`relative flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-all ${isActive
                    ? 'text-[#1A1A1A]'
                    : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]/70'
                    }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tab.key === 'PENDING_APPROVAL'
                        ? 'bg-amber-100 text-amber-700'
                        : tab.key === 'APPROVED'
                          ? 'bg-emerald-50 text-emerald-700'
                          : isActive
                            ? 'bg-[rgba(26,26,26,0.1)] text-[#1A1A1A]'
                            : 'bg-[rgba(26,26,26,0.06)] text-[#1A1A1A]/50'
                        }`}
                    >
                      {count}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A1A1A] rounded-t-full" />
                  )}
                </button>
              );
            })}
          </div>

          {/* ── Template Grid / List ── */}
          {loading ? (
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl overflow-hidden animate-pulse">
                  <div className="h-28 bg-[rgba(26,26,26,0.04)]" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-[rgba(26,26,26,0.06)] rounded-full w-3/4" />
                    <div className="h-2.5 bg-[rgba(26,26,26,0.04)] rounded-full w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  onPreview={setPreviewTemplate}
                  onEdit={handleOpenEdit}
                  onDuplicate={duplicateTemplate}
                  onArchive={archiveTemplate}
                  onDelete={(id) => setDeleteConfirm(id)}
                  onViewSends={(t) => setSendsTemplate(t)}
                />
              ))}
              {/* New Template CTA Card */}
              <NewTemplateCard onClick={handleOpenCreate} />
            </div>
          ) : (
            /* List View */
            <div className="bg-white border border-[rgba(26,26,26,0.08)] rounded-2xl overflow-hidden">
              {/* List Header */}
              <div className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-[rgba(26,26,26,0.06)] bg-[rgba(26,26,26,0.02)]">
                <div className="col-span-1 text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Ch.</div>
                <div className="col-span-4 text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Name</div>
                <div className="col-span-3 text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Subject / Preview</div>
                <div className="col-span-1 text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Status</div>
                <div className="col-span-1 text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Category</div>
                <div className="col-span-2 text-right text-[9px] font-black uppercase tracking-widest text-[#1A1A1A]/30">Actions</div>
              </div>
              {filtered.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-sm font-semibold text-[#1A1A1A]/30">No templates found</p>
                  <p className="text-xs text-[#1A1A1A]/20 mt-1">Try adjusting your filters or create a new template</p>
                </div>
              ) : (
                <div className="divide-y divide-[rgba(26,26,26,0.05)]">
                  {filtered.map((t) => {
                    const ch = CHANNEL_CONFIG[t.channel];
                    const st = STATUS_CONFIG[t.status];
                    const ChIcon = ch.icon;
                    return (
                      <div key={t.id} className="grid grid-cols-12 gap-4 px-4 py-3.5 items-center hover:bg-[rgba(26,26,26,0.02)] transition-colors group">
                        <div className="col-span-1">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: ch.bg }}
                          >
                            <ChIcon size={13} style={{ color: ch.text }} />
                          </span>
                        </div>
                        <div className="col-span-4">
                          <p className="text-sm font-semibold text-[#1A1A1A] truncate">{t.name}</p>
                          <p className="text-[10px] text-[#1A1A1A]/30 font-medium">
                            v{t.version} ·{' '}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSendsTemplate(t);
                              }}
                              className="underline decoration-dotted hover:text-[#1A1A1A] cursor-pointer inline transition-colors"
                            >
                              {t.usageCount.toLocaleString()} sent
                            </button>
                          </p>
                        </div>
                        <div className="col-span-3">
                          <p className="text-xs text-[#1A1A1A]/50 truncate">
                            {t.channel === 'EMAIL' ? t.subject || 'No subject' : t.content}
                          </p>
                        </div>
                        <div className="col-span-1">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: st.bg, color: st.text }}>
                            {st.label}
                          </span>
                        </div>
                        <div className="col-span-1">
                          <span className="text-xs text-[#1A1A1A]/40">{t.category || '—'}</span>
                        </div>
                        <div className="col-span-2 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setPreviewTemplate(t)} className="p-1.5 rounded-lg hover:bg-[rgba(26,26,26,0.06)] text-[#1A1A1A]/40 hover:text-[#1A1A1A] transition-all" title="Preview"><Eye size={13} /></button>
                          <button onClick={() => handleOpenEdit(t)} className="p-1.5 rounded-lg hover:bg-[rgba(26,26,26,0.06)] text-[#1A1A1A]/40 hover:text-[#1A1A1A] transition-all" title="Edit"><Edit2 size={13} /></button>
                          <button onClick={() => duplicateTemplate(t.id)} className="p-1.5 rounded-lg hover:bg-[rgba(26,26,26,0.06)] text-[#1A1A1A]/40 hover:text-[#1A1A1A] transition-all" title="Duplicate"><Copy size={13} /></button>
                          <button onClick={() => setDeleteConfirm(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-[#1A1A1A]/30 hover:text-red-500 transition-all" title="Delete"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Empty State (grid mode, no results) */}
          {!loading && viewMode === 'grid' && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[rgba(26,26,26,0.04)] flex items-center justify-center mb-4">
                <MessageSquare size={28} className="text-[#1A1A1A]/20" />
              </div>
              <h3 className="text-sm font-bold text-[#1A1A1A]/40 mb-1">No templates found</h3>
              <p className="text-xs text-[#1A1A1A]/25 mb-4">Try adjusting your filters or create a new template</p>
              <button
                onClick={handleOpenCreate}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#1A1A1A] rounded-xl hover:bg-[#333] transition-all"
              >
                <Plus size={13} />
                Create Your First Template
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Editor Drawer ── */}
      <EditorDrawer
        open={drawerOpen}
        template={editingTemplate}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSave}
        loading={loading}
      />

      {/* ── Preview Modal ── */}
      {previewTemplate && (
        <PreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#1A1A1A]/30 backdrop-blur-sm" onClick={() => setDeleteConfirm(null)} />
          <div className="relative w-full max-w-sm bg-white border border-[rgba(26,26,26,0.1)] rounded-2xl p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-sm font-bold text-[#1A1A1A] mb-1">Delete Template?</h3>
            <p className="text-xs text-[#1A1A1A]/50 mb-6">This action cannot be undone. The template will be permanently removed.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#F9F7F4] border border-[rgba(26,26,26,0.08)] text-[#1A1A1A] hover:bg-[rgba(26,26,26,0.06)] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-500 text-white transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Sends History Modal ── */}
      <SendsModal
        open={!!sendsTemplate}
        template={sendsTemplate}
        onClose={() => setSendsTemplate(null)}
        fetchSends={fetchTemplateSends}
      />
    </MainLayout>
  );
}
