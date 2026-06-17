import api from './api';

export const tenantService = {
  getConfig: async () => {
    const response = await api.get('/tenant/config');
    return response.data;
  },

  updateConfig: async (config: any) => {
    const response = await api.put('/tenant/config', { config });
    return response.data;
  }
};
