/**
 * OpenTCG Frontend - API Constants
 * API endpoint definitions
 */

/**
 * Base API URL from environment variable
 */
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api/v1';

/**
 * API endpoints
 */
export const API_ENDPOINTS = {
  CARDS: {
    BASE: '/cards',
    LOAD: '/cards/load',
    SEARCH: '/cards/search',
    BY_ID: (cardId: string) => `/cards/${cardId}`,
    BY_SET: (author: string, setName: string, version: string) => 
      `/cards/sets/${author}/${encodeURIComponent(setName)}/v${version}`,
  },
  SETS: {
    BASE: '/cards/sets',
    LIST: '/cards/sets',
  },
} as const;

