/**
 * OpenTCG Frontend - Common Types
 * Shared type definitions used across the application
 */

/**
 * API query parameters - generic key-value pairs for GET requests
 */
export interface ApiQueryParams {
  [key: string]: string | number | boolean | undefined;
}

/**
 * API request body data - generic payload for POST/PUT/PATCH requests
 */
export type ApiRequestBody = unknown;

/**
 * Action data for game actions - flexible object for action-specific data
 */
export interface ActionData {
  [key: string]: unknown;
}

/**
 * Error object with optional message property
 */
export interface ErrorWithMessage {
  message?: string;
  statusCode?: number;
}

/**
 * API error response structure
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
}

/**
 * Card search query parameters
 */
export interface CardSearchQueryParams extends ApiQueryParams {
  query?: string;
  cardType?: string;
  pokemonType?: string;
  author?: string;
  rarity?: string;
  limit?: number;
  offset?: number;
}

/**
 * Set filter query parameters
 */
export interface SetFilterQueryParams extends ApiQueryParams {
  author?: string;
  official?: boolean;
}

/**
 * Match query parameters
 */
export interface MatchQueryParams extends ApiQueryParams {
  tournamentId: string;
  state?: string;
  username?: string;
}

/**
 * Color mapping - maps keys to color strings
 */
export interface ColorMap {
  [key: string]: string;
}

/**
 * Count mapping - maps keys to numeric counts
 */
export interface CountMap {
  [key: string]: number;
}

