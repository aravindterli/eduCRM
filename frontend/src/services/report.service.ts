
import API from './api';

export interface DateRangeParams {
  startDate?: string; // 'YYYY-MM-DD'
  endDate?: string;
}

const buildParams = (dateRange?: DateRangeParams) => {
  if (!dateRange) return {};
  const params: any = {};
  if (dateRange.startDate) params.startDate = dateRange.startDate;
  if (dateRange.endDate) params.endDate = dateRange.endDate;
  return params;
};

export const reportService = {
  getLeadAnalytics: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/leads', { params: buildParams(dateRange) });
    return response.data;
  },

  getFunnel: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/funnel', { params: buildParams(dateRange) });
    return response.data;
  },

  getPrograms: async () => {
    const response = await API.get('/reports/programs');
    return response.data;
  },

  getFinance: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/finance', { params: buildParams(dateRange) });
    return response.data;
  },

  getassignedTos: async () => {
    const response = await API.get('/reports/assignedTos');
    return response.data;
  },

  getActivities: async () => {
    const response = await API.get('/reports/activities');
    return response.data;
  },

  getAgentPerformance: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/agent-performance', { params: buildParams(dateRange) });
    return response.data;
  },

  getSales: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/sales', { params: buildParams(dateRange) });
    return response.data;
  },

  getCommunication: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/communication', { params: buildParams(dateRange) });
    return response.data;
  },

  getNotifications: async (dateRange?: DateRangeParams) => {
    const response = await API.get('/reports/notifications', { params: buildParams(dateRange) });
    return response.data;
  },
};

