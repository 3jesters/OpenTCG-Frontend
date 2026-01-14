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
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const loginWithUsername = useAuthStore((state) => state.loginWithUsername);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const handleOAuthCallback = useAuthStore((state) => state.handleOAuthCallback);
  const logout = useAuthStore((state) => state.logout);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearError = useAuthStore((state) => state.clearError);

  // Backward compatibility: provide username from user object
  const username = user?.email || user?.name || null;

  return {
    user,
    username, // For backward compatibility
    isAuthenticated,
    loading,
    error,
    loginWithUsername,
    loginWithGoogle,
    handleOAuthCallback,
    logout,
    refreshToken,
    clearError,
  };
};

