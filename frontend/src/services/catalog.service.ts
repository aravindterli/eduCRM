import api from './api';

export const catalogService = {
  getAll: async () => {
    const response = await api.get('/catalog');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/catalog/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/catalog', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await api.patch(`/catalog/${id}`, data);
    return response.data;
  }
};
