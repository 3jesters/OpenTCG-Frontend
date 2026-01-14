/**
 * OpenTCG Frontend - Auth Types
 * TypeScript types and interfaces for authentication
 */

/**
 * User data from server
 */
export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Authentication response from server
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/**
 * Token refresh response from server
 */
export interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

/**
 * Authentication state
 */
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

/**
 * Login request (username method)
 */
export interface LoginRequest {
  username: string;
}

/**
 * Token refresh request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Logout request
 */
export interface LogoutRequest {
  refreshToken: string;
}
