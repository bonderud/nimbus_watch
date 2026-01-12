import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FilterState {
  activeUseCase: string;
  filters: Record<string, unknown>;
  setActiveUseCase: (useCase: string) => void;
  setFilter: (filterId: string, value: unknown) => void;
  setFilters: (filters: Record<string, unknown>) => void;
  clearFilter: (filterId: string) => void;
  clearFilters: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      activeUseCase: 'jobs',
      filters: {},

      setActiveUseCase: (useCase) =>
        set({ activeUseCase: useCase, filters: {} }),

      setFilter: (filterId, value) =>
        set((state) => ({
          filters: { ...state.filters, [filterId]: value },
        })),

      setFilters: (filters) =>
        set({ filters }),

      clearFilter: (filterId) =>
        set((state) => {
          const newFilters = { ...state.filters };
          delete newFilters[filterId];
          return { filters: newFilters };
        }),

      clearFilters: () =>
        set({ filters: {} }),
    }),
    {
      name: 'nimbus-watch-filters',
      partialize: (state) => ({
        activeUseCase: state.activeUseCase,
      }),
    }
  )
);
