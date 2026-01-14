/**
 * OpenTCG Frontend - Auth API Service
 * API functions for authentication operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  AuthResponse,
  TokenRefreshResponse,
  LoginRequest,
  RefreshTokenRequest,
  LogoutRequest,
} from '../../domain/types/auth.types';

/**
 * Check if Google OAuth is configured and available
 * This checks if the backend OAuth endpoint exists and is accessible
 */
export const checkGoogleOAuthAvailable = async (): Promise<boolean> => {
  try {
    const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api/v1';
    
    // Create AbortController for timeout (more compatible than AbortSignal.timeout)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
    
    // Try to access the Google OAuth endpoint (should return redirect or error, not 404)
    const response = await fetch(`${baseUrl}${API_ENDPOINTS.AUTH.GOOGLE}`, {
      method: 'HEAD', // Just check if endpoint exists
      redirect: 'manual', // Don't follow redirects
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    
    // If we get a redirect (302/301) or OK, OAuth is configured
    // If we get 404, it's not configured
    // If we get other errors, assume it might be configured but backend is down
    return response.status !== 404;
  } catch (error) {
    // Network errors or timeouts - assume OAuth might be available but backend unreachable
    // In this case, we'll let the user try and see what happens
    if (error instanceof Error && error.name !== 'AbortError') {
      console.warn('Error checking Google OAuth availability:', error);
    }
    // Return true to allow OAuth attempt (will fail gracefully if not configured)
    return true;
  }
};

/**
 * Login with username (development mode)
 */
export const loginWithUsername = async (
  username: string
): Promise<AuthResponse> => {
  const request: LoginRequest = { username };
  return apiClient.post<AuthResponse>(
    API_ENDPOINTS.AUTH.LOGIN_USERNAME,
    request
  );
};

/**
 * Initiate Google OAuth login (production mode)
 * Redirects user to Google OAuth endpoint
 */
export const loginWithGoogle = (): void => {
  const baseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api/v1';
  window.location.href = `${baseUrl}${API_ENDPOINTS.AUTH.GOOGLE}`;
};

/**
 * Handle OAuth callback
 * Extracts tokens from URL hash fragment (backend redirects with tokens in hash)
 * Hash fragments are not sent to server, making this more secure than query params
 */
export const handleOAuthCallback = async (): Promise<AuthResponse> => {
  // Extract tokens from URL hash (hash fragments are not sent to server)
  const hash = window.location.hash.substring(1); // Remove '#'
  const params = new URLSearchParams(hash);
  
  const accessToken = params.get('accessToken');
  const refreshToken = params.get('refreshToken');
  const userData = params.get('user');

  if (!accessToken || !refreshToken || !userData) {
    throw new Error('Missing authentication tokens in callback URL');
  }

  try {
    // Decode and parse user data
    const user = JSON.parse(decodeURIComponent(userData));
    
    // Return in the same format as other auth responses
    return {
      user,
      accessToken: decodeURIComponent(accessToken),
      refreshToken: decodeURIComponent(refreshToken),
    };
  } catch (error) {
    throw new Error('Failed to parse authentication data from callback');
  }
};

/**
 * Refresh access token using refresh token
 */
export const refreshToken = async (
  refreshToken: string
): Promise<TokenRefreshResponse> => {
  const request: RefreshTokenRequest = { refreshToken };
  return apiClient.post<TokenRefreshResponse>(
    API_ENDPOINTS.AUTH.REFRESH,
    request
  );
};

/**
 * Logout and invalidate refresh token
 */
export const logout = async (refreshToken: string): Promise<void> => {
  const request: LogoutRequest = { refreshToken };
  try {
    await apiClient.post(API_ENDPOINTS.AUTH.LOGOUT, request);
  } catch (error) {
    // Even if logout API call fails, we should clear tokens client-side
    console.error('Logout API call failed:', error);
  }
};
