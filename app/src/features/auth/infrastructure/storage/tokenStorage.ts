/**
 * OpenTCG Frontend - Token Storage Utilities
 * Utilities for managing authentication tokens in localStorage
 */

import { User } from '../../domain/types/auth.types';

const ACCESS_TOKEN_KEY = 'opentcg_access_token';
const REFRESH_TOKEN_KEY = 'opentcg_refresh_token';
const USER_KEY = 'opentcg_user';

/**
 * Retrieve access token from localStorage
 */
export const getAccessToken = (): string | null => {
  try {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch (error) {
    // LocalStorage not available
    return null;
  }
};

/**
 * Retrieve refresh token from localStorage
 */
export const getRefreshToken = (): string | null => {
  try {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  } catch (error) {
    // LocalStorage not available
    return null;
  }
};

/**
 * Retrieve user data from localStorage
 */
export const getStoredUser = (): User | null => {
  try {
    const userJson = localStorage.getItem(USER_KEY);
    if (!userJson) return null;
    return JSON.parse(userJson) as User;
  } catch (error) {
    // LocalStorage not available or invalid JSON
    return null;
  }
};

/**
 * Store tokens and user data in localStorage
 */
export const setTokens = (
  accessToken: string,
  refreshToken: string,
  user?: User
): void => {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  } catch (error) {
    // LocalStorage not available
    console.error('Failed to store tokens:', error);
  }
};

/**
 * Clear all tokens and user data from localStorage
 */
export const clearTokens = (): void => {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  } catch (error) {
    // LocalStorage not available
    console.error('Failed to clear tokens:', error);
  }
};

/**
 * Update access token (keep refresh token and user)
 */
export const updateAccessToken = (accessToken: string): void => {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } catch (error) {
    // LocalStorage not available
    console.error('Failed to update access token:', error);
  }
};

/**
 * Update tokens (keep user)
 */
export const updateTokens = (
  accessToken: string,
  refreshToken: string
): void => {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch (error) {
    // LocalStorage not available
    console.error('Failed to update tokens:', error);
  }
};
