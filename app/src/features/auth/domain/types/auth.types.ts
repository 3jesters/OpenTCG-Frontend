/**
 * OpenTCG Frontend - Auth Types
 * TypeScript types and interfaces for authentication
 */

/**
 * Authentication state
 */
export interface AuthState {
  username: string | null;
  isAuthenticated: boolean;
}

/**
 * Login request
 */
export interface LoginRequest {
  username: string;
}

