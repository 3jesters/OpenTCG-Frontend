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
    console.error('Error reading from sessionStorage:', error);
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
    console.error('Error writing to sessionStorage:', error);
  }
};

/**
 * Remove username from sessionStorage
 */
export const clearStoredUsername = (): void => {
  try {
    sessionStorage.removeItem(USERNAME_KEY);
  } catch (error) {
    console.error('Error clearing sessionStorage:', error);
  }
};

