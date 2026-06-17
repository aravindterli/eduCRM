
import { create } from 'zustand';
import { reportService } from '@/services/report.service';

export interface DateRange {
  startDate: string;
  endDate: string;
}

const getDefaultDateRange = (): DateRange => {
  const end = new Date();
  const start = new Date();
  start.setFullYear(start.getFullYear() - 1);
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
};

interface ReportState {
  funnelData: any[];
  programData: any[];
  financeData: any;
  leadStats: any;
  counselorData: any[];
  agentPerformance: any[];
  activityLogs: any[];
  salesData: any | null;
  commData: any | null;
  notifData: any | null;
  dateRange: DateRange;

  // Per-action loading flags
  loadingFunnel: boolean;
  loadingLeadStats: boolean;
  loadingFinance: boolean;
  loadingCounselors: boolean;
  loadingAgents: boolean;
  loadingSales: boolean;
  loadingComm: boolean;
  loadingNotif: boolean;
  loading: boolean; // backwards compat alias

  setDateRange: (range: DateRange) => void;
  fetchFunnel: () => Promise<void>;
  fetchPrograms: () => Promise<void>;
  fetchFinance: () => Promise<void>;
  fetchLeadStats: () => Promise<void>;
  fetchCounselors: () => Promise<void>;
  fetchActivities: () => Promise<void>;
  fetchAgentPerformance: () => Promise<void>;
  fetchSales: () => Promise<void>;
  fetchCommunication: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  fetchAllForAdmin: () => Promise<void>;
}

const isAuthError = (err: any) =>
  err.response?.status === 401 || err.response?.status === 403;

export const useReportStore = create<ReportState>((set, get) => ({
  funnelData: [],
  programData: [],
  financeData: null,
  leadStats: null,
  counselorData: [],
  agentPerformance: [],
  activityLogs: [],
  salesData: null,
  commData: null,
  notifData: null,
  dateRange: getDefaultDateRange(),
  loadingFunnel: false,
  loadingLeadStats: false,
  loadingFinance: false,
  loadingCounselors: false,
  loadingAgents: false,
  loadingSales: false,
  loadingComm: false,
  loadingNotif: false,
  loading: false,

  setDateRange: (range) => set({ dateRange: range }),

  fetchFunnel: async () => {
    set({ loadingFunnel: true, loading: true });
    try {
      const data = await reportService.getFunnel(get().dateRange);
      set({ funnelData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] Funnel:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingFunnel: false, loading: false });
    }
  },

  fetchPrograms: async () => {
    try {
      const data = await reportService.getPrograms();
      set({ programData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
    }
  },

  fetchFinance: async () => {
    set({ loadingFinance: true });
    try {
      const data = await reportService.getFinance(get().dateRange);
      set({ financeData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] Finance:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingFinance: false });
    }
  },

  fetchLeadStats: async () => {
    set({ loadingLeadStats: true, loading: true });
    try {
      const data = await reportService.getLeadAnalytics(get().dateRange);
      set({ leadStats: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] LeadStats:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingLeadStats: false, loading: false });
    }
  },

  fetchCounselors: async () => {
    set({ loadingCounselors: true });
    try {
      const data = await reportService.getassignedTos();
      set({ counselorData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
    } finally {
      set({ loadingCounselors: false });
    }
  },

  fetchActivities: async () => {
    try {
      const data = await reportService.getActivities();
      set({ activityLogs: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
    }
  },

  fetchAgentPerformance: async () => {
    set({ loadingAgents: true });
    try {
      const data = await reportService.getAgentPerformance(get().dateRange);
      set({ agentPerformance: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] AgentPerformance:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingAgents: false });
    }
  },

  fetchSales: async () => {
    set({ loadingSales: true });
    try {
      const data = await reportService.getSales(get().dateRange);
      set({ salesData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] Sales:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingSales: false });
    }
  },

  fetchCommunication: async () => {
    set({ loadingComm: true });
    try {
      const data = await reportService.getCommunication(get().dateRange);
      set({ commData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] Communication:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingComm: false });
    }
  },

  fetchNotifications: async () => {
    set({ loadingNotif: true });
    try {
      const data = await reportService.getNotifications(get().dateRange);
      set({ notifData: data });
    } catch (err: any) {
      if (isAuthError(err)) return;
      console.error('[ReportStore] Notifications:', err.response?.data?.message || err.message);
    } finally {
      set({ loadingNotif: false });
    }
  },

  fetchAllForAdmin: async () => {
    const store = get();
    await Promise.all([
      store.fetchFunnel(),
      store.fetchLeadStats(),
      store.fetchFinance(),
      store.fetchCounselors(),
      store.fetchAgentPerformance(),
      store.fetchSales(),
      store.fetchCommunication(),
      store.fetchNotifications(),
    ]);
  },
}));

