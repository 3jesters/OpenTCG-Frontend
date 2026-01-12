/**
 * OpenTCG Frontend - Session Storage Utilities
 * Utilities for managing username in sessionStorage
 */

const USERNAME_KEY = 'opentcg_username';

/**
 * Retrieve username from sessionStorage
 */
export const getStoredUsername = (): string | null => {
  try {
    const username = sessionStorage.getItem(USERNAME_KEY);
    return username ? username : null;
  } catch (error) {
    // SessionStorage not available
    return null;
  }
};

/**
 * Store username in sessionStorage
 */
export const setStoredUsername = (username: string): void => {
  try {
    sessionStorage.setItem(USERNAME_KEY, username);
  } catch (error) {
    // SessionStorage not available
  }
};

/**
 * Remove username from sessionStorage
 */
export const clearStoredUsername = (): void => {
  try {
    sessionStorage.removeItem(USERNAME_KEY);
  } catch (error) {
    // SessionStorage not available
  }
};

