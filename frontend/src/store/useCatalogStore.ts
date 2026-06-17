import { create } from 'zustand';
import { catalogService } from '@/services/catalog.service';

interface CatalogState {
  catalogs: any[];
  currentCatalog: any | null;
  loading: boolean;
  error: string | null;
  fetchCatalogs: () => Promise<void>;
  fetchCatalogById: (id: string) => Promise<any>;
  createCatalog: (data: any) => Promise<any>;
  updateCatalog: (id: string, data: any) => Promise<any>;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  catalogs: [],
  currentCatalog: null,
  loading: false,
  error: null,
  
  fetchCatalogs: async () => {
    set({ loading: true });
    try {
      const data = await catalogService.getAll();
      set({ catalogs: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },
  
  fetchCatalogById: async (id) => {
    set({ loading: true });
    try {
      const data = await catalogService.getById(id);
      set({ currentCatalog: data, loading: false });
      return data;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  createCatalog: async (data) => {
    set({ loading: true });
    try {
      const res = await catalogService.create(data);
      set((state) => ({ catalogs: [...state.catalogs, res], loading: false }));
      return res;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  updateCatalog: async (id, data) => {
    set({ loading: true });
    try {
      const res = await catalogService.update(id, data);
      set((state) => ({
        catalogs: state.catalogs.map((c) => (c.id === id ? res : c)),
        currentCatalog: state.currentCatalog?.id === id ? res : state.currentCatalog,
        loading: false
      }));
      return res;
    } catch (err: any) {
      set({ error: err.message, loading: false });
      throw err;
    }
  }
}));
