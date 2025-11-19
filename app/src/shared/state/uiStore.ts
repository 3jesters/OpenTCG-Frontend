/**
 * OpenTCG Frontend - UI State Store
 * Zustand store for managing global UI state
 */

import { create } from 'zustand';

interface UiStore {
  // Modal state
  isModalOpen: boolean;
  modalContent: React.ReactNode | null;
  openModal: (content: React.ReactNode) => void;
  closeModal: () => void;

  // Mobile menu state
  isMobileMenuOpen: boolean;
  toggleMobileMenu: () => void;
  closeMobileMenu: () => void;

  // Filter sidebar state (mobile)
  isFilterSidebarOpen: boolean;
  toggleFilterSidebar: () => void;
  closeFilterSidebar: () => void;

  // Theme (optional for future dark mode)
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useUiStore = create<UiStore>((set) => ({
  // Modal state
  isModalOpen: false,
  modalContent: null,
  openModal: (content) => set({ isModalOpen: true, modalContent: content }),
  closeModal: () => set({ isModalOpen: false, modalContent: null }),

  // Mobile menu state
  isMobileMenuOpen: false,
  toggleMobileMenu: () =>
    set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  // Filter sidebar state
  isFilterSidebarOpen: false,
  toggleFilterSidebar: () =>
    set((state) => ({ isFilterSidebarOpen: !state.isFilterSidebarOpen })),
  closeFilterSidebar: () => set({ isFilterSidebarOpen: false }),

  // Theme
  theme: 'light',
  setTheme: (theme) => set({ theme }),
}));

