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
    PREVIEW_SET: (author: string, setName: string, version: string) =>
      `/cards/sets/preview/${author}/${encodeURIComponent(setName)}/v${version}`,
    PREVIEW_CARD: (author: string, setName: string, version: string, cardNumber: string) =>
      `/cards/sets/preview/${author}/${encodeURIComponent(setName)}/v${version}/card/${cardNumber}`,
    EDITOR: {
      CREATE: '/cards/editor/create',
    },
    STRENGTH: (cardId: string) => `/cards/strength/${cardId}`,
  },
  SETS: {
    BASE: '/cards/sets',
    LIST: '/cards/sets', // Main endpoint with optional query params (author, official)
    AVAILABLE: '/cards/sets/available', // Backward compatibility endpoint
  },
  TOURNAMENTS: {
    BASE: '/tournaments',
    BY_ID: (id: string) => `/tournaments/${id}`,
  },
  DECKS: {
    BASE: '/decks',
    BY_ID: (id: string) => `/decks/${id}`,
    VALIDATE: (id: string) => `/decks/${id}/validate`,
    CARDS: (id: string) => `/decks/${id}/cards`,
  },
  MATCHES: {
    BASE: '/matches',
    BY_ID: (id: string) => `/matches/${id}`,
    JOIN: (id: string) => `/matches/${id}/join`,
    START: (id: string) => `/matches/${id}/start`,
    STATE: (id: string) => `/matches/${id}/state`,
    ACTIONS: (id: string) => `/matches/${id}/actions`,
    CANCEL: (id: string) => `/matches/${id}/cancel`,
    AI_PLAYERS: '/matches/ai-players',
  },
  AUTH: {
    LOGIN_USERNAME: '/auth/login/username',
    GOOGLE: '/auth/google',
    GOOGLE_CALLBACK: '/auth/google/callback',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
} as const;

