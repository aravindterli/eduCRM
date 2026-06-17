import { create } from 'zustand';
import API from '../services/api';

export type TemplateChannel = 'EMAIL' | 'SMS' | 'WHATSAPP' | 'DOCUMENT' | 'INTERNAL';
export type TemplateStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'ARCHIVED';

export const PREDEFINED_CATEGORIES = ['Onboarding', 'Sales', 'Support', 'Marketing', 'Finance', 'Renewal'];
export const PREDEFINED_TAGS = ['follow-up', 'welcome', 'renewal', 'invoice', 'demo', 'reminder'];

export interface Template {
  id: string;
  name: string;
  content: string;
  subject?: string;
  channel: TemplateChannel;
  status: TemplateStatus;
  category: string;
  tags: string[];
  usageCount: number;
  version: number;
  hasLetterhead?: boolean;
  letterheadHeader?: string;
  letterheadFooter?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface TemplateState {
  templates: Template[];
  loading: boolean;

  // Filter state
  activeChannel: 'ALL' | TemplateChannel;
  activeStatus: 'ALL' | TemplateStatus;
  activeCategory: string;
  activeTag: string;
  searchQuery: string;
  viewMode: 'grid' | 'list';

  // Filter setters
  setActiveChannel: (c: 'ALL' | TemplateChannel) => void;
  setActiveStatus: (s: 'ALL' | TemplateStatus) => void;
  setActiveCategory: (cat: string) => void;
  setActiveTag: (tag: string) => void;
  setSearchQuery: (q: string) => void;
  setViewMode: (m: 'grid' | 'list') => void;

  // Computed (call as function)
  getFilteredTemplates: () => Template[];
  getCounts: () => {
    all: number;
    approved: number;
    pending: number;
    drafts: number;
    archived: number;
  };

  // CRUD
  fetchTemplates: () => Promise<void>;
  createTemplate: (data: Partial<Template> & { content: string; channel: TemplateChannel }) => Promise<boolean>;
  updateTemplate: (id: string, data: Partial<Template>) => Promise<boolean>;
  deleteTemplate: (id: string) => Promise<boolean>;
  duplicateTemplate: (id: string) => Promise<boolean>;
  archiveTemplate: (id: string) => Promise<boolean>;
  fetchTemplateSends: (id: string) => Promise<any[]>;
}

const normalize = (t: any): Template => ({
  id: t.id,
  name: t.name || '',
  content: t.content || '',
  subject: t.subject || '',
  channel: (t.channel as TemplateChannel) || 'EMAIL',
  status: (t.status as TemplateStatus) || 'APPROVED',
  category: t.category || '',
  tags: Array.isArray(t.tags) ? t.tags : [],
  usageCount: Number(t.usageCount) || 0,
  version: Number(t.version) || 1,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
  hasLetterhead: !!t.hasLetterhead,
  letterheadHeader: t.letterheadHeader || '',
  letterheadFooter: t.letterheadFooter || '',
});

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  loading: false,
  activeChannel: 'ALL',
  activeStatus: 'ALL',
  activeCategory: 'ALL',
  activeTag: '',
  searchQuery: '',
  viewMode: 'grid',

  setActiveChannel: (c) => set({ activeChannel: c }),
  setActiveStatus: (s) => set({ activeStatus: s }),
  setActiveCategory: (cat) => set({ activeCategory: cat }),
  setActiveTag: (tag) => set({ activeTag: tag }),
  setSearchQuery: (q) => set({ searchQuery: q }),
  setViewMode: (m) => set({ viewMode: m }),

  getFilteredTemplates: () => {
    const { templates, activeChannel, activeStatus, activeCategory, activeTag, searchQuery } = get();
    return templates.filter((t) => {
      if (activeChannel !== 'ALL' && t.channel !== activeChannel) return false;
      if (activeStatus !== 'ALL' && t.status !== activeStatus) return false;
      if (activeCategory !== 'ALL' && activeCategory !== '' && t.category !== activeCategory) return false;
      if (activeTag && !t.tags.includes(activeTag)) return false;
      if (searchQuery && !t.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    });
  },

  getCounts: () => {
    const { templates } = get();
    return {
      all: templates.length,
      approved: templates.filter((t) => t.status === 'APPROVED').length,
      pending: templates.filter((t) => t.status === 'PENDING_APPROVAL').length,
      drafts: templates.filter((t) => t.status === 'DRAFT').length,
      archived: templates.filter((t) => t.status === 'ARCHIVED').length,
    };
  },

  fetchTemplates: async () => {
    set({ loading: true });
    try {
      const { data } = await API.get('/templates');
      const normalized = (Array.isArray(data) ? data : []).map(normalize);
      set({ templates: normalized });
    } catch (error) {
      console.error('Failed to fetch templates:', error);
    } finally {
      set({ loading: false });
    }
  },

  createTemplate: async (templateData) => {
    set({ loading: true });
    try {
      await API.post('/templates', templateData);
      await get().fetchTemplates();
      return true;
    } catch (error) {
      console.error('Failed to create template:', error);
      return false;
    } finally {
      set({ loading: false });
    }
  },

  updateTemplate: async (id, templateData) => {
    set({ loading: true });
    try {
      await API.put(`/templates/${id}`, templateData);
      await get().fetchTemplates();
      return true;
    } catch (error) {
      console.error('Failed to update template:', error);
      return false;
    } finally {
      set({ loading: false });
    }
  },

  deleteTemplate: async (id) => {
    set({ loading: true });
    try {
      await API.delete(`/templates/${id}`);
      await get().fetchTemplates();
      return true;
    } catch (error) {
      console.error('Failed to delete template:', error);
      return false;
    } finally {
      set({ loading: false });
    }
  },

  duplicateTemplate: async (id) => {
    set({ loading: true });
    try {
      await API.post(`/templates/${id}/duplicate`);
      await get().fetchTemplates();
      return true;
    } catch (error) {
      console.error('Failed to duplicate template:', error);
      return false;
    } finally {
      set({ loading: false });
    }
  },

  archiveTemplate: async (id) => {
    set({ loading: true });
    try {
      await API.patch(`/templates/${id}/archive`);
      await get().fetchTemplates();
      return true;
    } catch (error) {
      console.error('Failed to archive template:', error);
      return false;
    } finally {
      set({ loading: false });
    }
  },

  fetchTemplateSends: async (id) => {
    try {
      const { data } = await API.get(`/templates/${id}/sends`);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Failed to fetch template sends:', error);
      return [];
    }
  },
}));
