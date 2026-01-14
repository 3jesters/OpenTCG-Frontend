/**
 * OpenTCG Frontend - Auth Store
 * Zustand store for managing authentication state
 */

import { create } from 'zustand';
import {
  getAccessToken,
  getRefreshToken,
  getStoredUser,
  setTokens,
  clearTokens,
  updateTokens,
} from '../../infrastructure/storage/tokenStorage';
import {
  loginWithUsername,
  loginWithGoogle,
  handleOAuthCallback,
  refreshToken as refreshTokenApi,
  logout as logoutApi,
} from '../../infrastructure/api/authApi';
import { UserEntity } from '../../domain/entities/User';

interface AuthStore {
  user: UserEntity | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  
  // Actions
  loginWithUsername: (username: string) => Promise<void>;
  loginWithGoogle: () => void;
  handleOAuthCallback: () => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  initialize: () => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set, _get) => ({
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,

  loginWithUsername: async (username: string) => {
    set({ loading: true, error: null });
    try {
      const response = await loginWithUsername(username);
      const userEntity = UserEntity.create(response.user);
      setTokens(response.accessToken, response.refreshToken, response.user);
      set({
        user: userEntity,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed';
      set({
        loading: false,
        error: errorMessage,
        isAuthenticated: false,
        user: null,
      });
      throw error;
    }
  },

  loginWithGoogle: () => {
    loginWithGoogle();
    // User will be redirected, so we don't update state here
  },

  handleOAuthCallback: async () => {
    set({ loading: true, error: null });
    try {
      const response = await handleOAuthCallback();
      const userEntity = UserEntity.create(response.user);
      setTokens(response.accessToken, response.refreshToken, response.user);
      set({
        user: userEntity,
        isAuthenticated: true,
        loading: false,
        error: null,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'OAuth callback failed';
      set({
        loading: false,
        error: errorMessage,
        isAuthenticated: false,
        user: null,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      const refreshToken = getRefreshToken();
      if (refreshToken) {
        await logoutApi(refreshToken);
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
      // Continue with client-side cleanup even if API call fails
    } finally {
      clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      });
    }
  },

  refreshToken: async () => {
    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const response = await refreshTokenApi(currentRefreshToken);
      updateTokens(response.accessToken, response.refreshToken);
      
      // Optionally update user if it changed
      const storedUser = getStoredUser();
      if (storedUser) {
        const userEntity = UserEntity.create(storedUser);
        set({ user: userEntity });
      }
    } catch (error) {
      // Refresh failed, clear tokens and logout
      clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        error: 'Session expired. Please log in again.',
      });
      throw error;
    }
  },

  initialize: async () => {
    set({ loading: true });
    try {
      const accessToken = getAccessToken();
      const storedUser = getStoredUser();

      if (accessToken && storedUser) {
        // We have tokens and user data, consider user authenticated
        // In a real app, you might want to validate the token with the server
        const userEntity = UserEntity.create(storedUser);
        set({
          user: userEntity,
          isAuthenticated: true,
          loading: false,
        });
      } else {
        // No tokens or user data, user is not authenticated
        clearTokens();
        set({
          user: null,
          isAuthenticated: false,
          loading: false,
        });
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      clearTokens();
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
        error: 'Failed to initialize authentication',
      });
    }
  },

  setError: (error: string | null) => {
    set({ error });
  },

  clearError: () => {
    set({ error: null });
  },
}));
