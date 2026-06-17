import { create } from 'zustand';
import { leadService, Lead } from '@/services/lead.service';
import { tenantService } from '@/services/tenant.service';

export interface NurturingColumn {
  id: string;
  label: string;
  stage: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  isDefault?: boolean;
  tag?: string;
}

export const defaultColumns: NurturingColumn[] = [
  { id: 'new', label: 'New', stage: 'NEW', icon: 'Sparkles', color: 'text-blue-600', bg: 'bg-blue-100/70', border: 'border-blue-200', isDefault: true },
  { id: 'contacted', label: 'Contacted', stage: 'CONTACTED', icon: 'Phone', color: 'text-indigo-600', bg: 'bg-indigo-100/70', border: 'border-indigo-200', isDefault: true },
  { id: 'responded', label: 'Responded', stage: 'RESPONDED', icon: 'MessageCircle', color: 'text-cyan-600', bg: 'bg-cyan-100/70', border: 'border-cyan-200', isDefault: true },
  { id: 'qualified', label: 'Qualified', stage: 'QUALIFIED', icon: 'UserCheck', color: 'text-teal-600', bg: 'bg-teal-100/70', border: 'border-teal-200', isDefault: true },
  { id: 'meetingScheduled', label: 'Meeting Scheduled', stage: 'MEETING SCHEDULED', icon: 'CalendarIcon', color: 'text-amber-600', bg: 'bg-amber-100/70', border: 'border-amber-200', isDefault: true },
  { id: 'proposalSent', label: 'Proposal Sent', stage: 'PROPOSAL SENT', icon: 'FileText', color: 'text-purple-600', bg: 'bg-purple-100/70', border: 'border-purple-200', isDefault: true },
  { id: 'negotiation', label: 'Negotiation', stage: 'NEGOTIATION', icon: 'Handshake', color: 'text-emerald-600', bg: 'bg-emerald-100/70', border: 'border-emerald-200', isDefault: true },
  { id: 'converted', label: 'Converted', stage: 'CONVERTED', icon: 'Award', color: 'text-yellow-600', bg: 'bg-yellow-100/70', border: 'border-yellow-200', isDefault: true },
  { id: 'onHold', label: 'On Hold', stage: 'ON HOLD', icon: 'Pause', color: 'text-slate-600', bg: 'bg-slate-100/70', border: 'border-slate-200', isDefault: true },
  { id: 'lost', label: 'Lost', stage: 'LOST', icon: 'XCircle', color: 'text-rose-600', bg: 'bg-rose-100/70', border: 'border-rose-200', isDefault: true },
  { id: 'reEngagement', label: 'Re-Engagement', stage: 'RE-ENGAGEMENT', icon: 'Flame', color: 'text-orange-600', bg: 'bg-orange-100/70', border: 'border-orange-200', isDefault: true },
];

interface LeadState {
  leads: Lead[];
  stats: any;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stages: string[];
  nurturingColumns: NurturingColumn[];
  fetchLeads: (page?: number, limit?: number, filters?: any) => Promise<void>;
  fetchStats: () => Promise<void>;
  addLead: (data: Partial<Lead>) => Promise<boolean>;
  importLeads: (leads: any[]) => Promise<any>;
  scheduleCall: (leadId: string, data: { notes: string, scheduledAt: string }) => Promise<boolean>;
  updateStage: (leadId: string, stage: string) => Promise<boolean>;
  updateLead: (leadId: string, data: Partial<Lead>) => Promise<boolean>;
  deleteLead: (leadId: string) => Promise<boolean>;
  reactivateLead: (leadId: string) => Promise<boolean>;
  bulkSendWhatsApp: (leadIds: string[], message: string, imageUrl?: string, templateName?: string) => Promise<any>;
  bulkSendCommunication: (data: {
    leadIds: string[];
    channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
    subject?: string;
    message: string;
    imageUrl?: string;
    templateName?: string;
    cc?: string;
    bcc?: string;
    attachments?: { filename: string; filenameInStorage: string }[];
  }) => Promise<any>;
  uploadMedia: (file: File) => Promise<string | null>;
  uploadAttachment: (file: File) => Promise<{ filename: string; filenameInStorage: string } | null>;
  fetchStagesAndColumns: () => Promise<void>;
  saveNurturingColumns: (columns: NurturingColumn[]) => Promise<boolean>;
}

export const useLeadStore = create<LeadState>((set, get) => ({
  leads: [],
  stats: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  stages: [],
  nurturingColumns: [],

  fetchLeads: async (page, limit, filters) => {
    set({ loading: true });
    try {
      const currentPage = page || get().page;
      const currentLimit = limit || get().limit;
      const response = await leadService.getAll(currentPage, currentLimit, filters);
      set({ 
        leads: response.leads, 
        total: response.total,
        page: response.page,
        limit: response.limit,
        totalPages: response.totalPages,
        loading: false 
      });
    } catch (err: any) {
      if (err.response?.status === 401) return;
      set({ error: err.message, loading: false });
    }
  },

  fetchStats: async () => {
    set({ loading: true });
    try {
      const data = await leadService.getStats();
      set({ stats: data, loading: false });
    } catch (err: any) {
      if (err.response?.status === 401) return;
      set({ error: err.message, loading: false });
    }
  },

  addLead: async (data: Partial<Lead>) => {
    set({ loading: true });
    try {
      await leadService.create(data);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      const stats = await leadService.getStats();
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        stats, 
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  importLeads: async (leads: any[]) => {
    set({ loading: true });
    try {
      const results = await leadService.bulkImport(leads);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      const stats = await leadService.getStats();
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        stats, 
        loading: false 
      });
      return results;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  scheduleCall: async (leadId, data) => {
    set({ loading: true });
    try {
      await leadService.scheduleCall(leadId, data);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  updateStage: async (leadId, stage) => {
    set({ loading: true });
    try {
      await leadService.updateStage(leadId, stage);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      const stats = await leadService.getStats();
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        stats, 
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  updateLead: async (leadId, data) => {
    set({ loading: true });
    try {
      await leadService.update(leadId, data);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  deleteLead: async (leadId) => {
    set({ loading: true });
    try {
      await leadService.delete(leadId);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      const stats = await leadService.getStats();
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        stats, 
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  reactivateLead: async (leadId) => {
    set({ loading: true });
    try {
      await leadService.reactivateLead(leadId);
      const { page, limit } = get();
      const response = await leadService.getAll(page, limit);
      const stats = await leadService.getStats();
      set({ 
        leads: response.leads,
        total: response.total,
        totalPages: response.totalPages,
        stats, 
        loading: false 
      });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  },

  bulkSendWhatsApp: async (leadIds, message, imageUrl, templateName) => {
    set({ loading: true });
    try {
      const results = await leadService.bulkSendWhatsApp(leadIds, message, imageUrl, templateName);
      set({ loading: false });
      return { success: true, results };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      if (err.response?.status === 422 && err.response?.data?.code === 'CONNECTOR_NOT_CONFIGURED') {
        return {
          success: false,
          connectorError: true,
          connector: err.response.data.connector,
          error: err.response.data.message
        };
      }
      return { success: false, error: err.response?.data?.message || err.message };
    }
  },

  bulkSendCommunication: async (data) => {
    set({ loading: true });
    try {
      const results = await leadService.bulkSendCommunication(data);
      set({ loading: false });
      return { success: true, results };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      if (err.response?.status === 422 && err.response?.data?.code === 'CONNECTOR_NOT_CONFIGURED') {
        return {
          success: false,
          connectorError: true,
          connector: err.response.data.connector,
          error: err.response.data.message
        };
      }
      return { success: false, error: err.response?.data?.message || err.message };
    }
  },

  uploadMedia: async (file) => {
    set({ loading: true });
    try {
      const result = await leadService.uploadMedia(file);
      set({ loading: false });
      return result.url;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  uploadAttachment: async (file) => {
    set({ loading: true });
    try {
      const result = await leadService.uploadAttachment(file);
      set({ loading: false });
      return {
        filename: result.filename,
        filenameInStorage: result.filenameInStorage
      };
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  fetchStagesAndColumns: async () => {
    try {
      const response = await tenantService.getConfig();
      const config = response?.config || {};
      let columns = config.customStages;
      if (!columns || !Array.isArray(columns) || columns.length === 0) {
        columns = defaultColumns;
      }
      const stagesList = columns.map((col: any) => col.stage || col.id.toUpperCase());
      set({ nurturingColumns: columns, stages: stagesList });
    } catch (err: any) {
      const stagesList = defaultColumns.map((col: any) => col.stage);
      set({ nurturingColumns: defaultColumns, stages: stagesList });
    }
  },

  saveNurturingColumns: async (columns) => {
    set({ loading: true });
    try {
      await tenantService.updateConfig({ customStages: columns });
      const stagesList = columns.map((col: any) => col.stage || col.id.toUpperCase());
      set({ nurturingColumns: columns, stages: stagesList, loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      return false;
    }
  }
}));
