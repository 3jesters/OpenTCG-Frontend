/**
 * OpenTCG Frontend - Search State Store
 * Zustand store for managing search filters
 */

import { create } from 'zustand';
import { SearchFilters } from '../../../../types';
import { APP_CONFIG } from '../../../../shared/constants';

interface SearchStore {
  filters: SearchFilters;
  setFilters: (filters: Partial<SearchFilters>) => void;
  setQuery: (query: string) => void;
  clearFilters: () => void;
  resetPagination: () => void;
}

const defaultFilters: SearchFilters = {
  limit: APP_CONFIG.DEFAULT_PAGE_SIZE,
  offset: 0,
};

export const useSearchStore = create<SearchStore>((set) => ({
  filters: defaultFilters,

  setFilters: (newFilters) =>
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    })),

  setQuery: (query) =>
    set((state) => ({
      filters: { ...state.filters, query, offset: 0 },
    })),

  clearFilters: () =>
    set({
      filters: defaultFilters,
    }),

  resetPagination: () =>
    set((state) => ({
      filters: { ...state.filters, offset: 0 },
    })),
}));

