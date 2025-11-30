/**
 * OpenTCG Frontend - Auth Store
 * Zustand store for managing authentication state
 */

import { create } from 'zustand';
import {
  getStoredUsername,
  setStoredUsername,
  clearStoredUsername,
} from '../../infrastructure/storage/sessionStorage';

interface AuthStore {
  username: string | null;
  isAuthenticated: boolean;
  login: (username: string) => void;
  logout: () => void;
  initialize: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  username: null,
  isAuthenticated: false,

  login: (username: string) => {
    const trimmedUsername = username.trim();
    if (trimmedUsername) {
      setStoredUsername(trimmedUsername);
      set({
        username: trimmedUsername,
        isAuthenticated: true,
      });
    }
  },

  logout: () => {
    clearStoredUsername();
    set({
      username: null,
      isAuthenticated: false,
    });
  },

  initialize: () => {
    const storedUsername = getStoredUsername();
    if (storedUsername) {
      set({
        username: storedUsername,
        isAuthenticated: true,
      });
    }
  },
}));

