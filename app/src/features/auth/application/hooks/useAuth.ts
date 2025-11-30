/**
 * OpenTCG Frontend - useAuth Hook
 * React hook for accessing authentication state and methods
 */

import { useAuthStore } from '../state/authStore';

/**
 * Hook to access authentication state and methods
 * @returns {Object} Auth state and methods
 */
export const useAuth = () => {
  const username = useAuthStore((state) => state.username);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);

  return {
    username,
    isAuthenticated,
    login,
    logout,
  };
};

