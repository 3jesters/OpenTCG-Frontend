/**
 * OpenTCG Frontend - Route Constants
 * Application route paths
 */

/**
 * Application routes
 */
export const ROUTES = {
  HOME: '/',
  SETS: '/sets',
  SET_DETAIL: (author: string, setName: string, version: string) =>
    `/sets/${author}/${encodeURIComponent(setName)}/${version}`,
  CARD_DETAIL: (cardId: string) => `/cards/${cardId}`,
  SEARCH: '/search',
  CARD_EDITOR: '/cards/editor',
  TOURNAMENTS: '/tournaments',
  TOURNAMENT_DETAIL: (id: string) => `/tournaments/${id}`,
  DECKS: '/decks',
  DECK_DETAIL: (id: string) => `/decks/${id}`,
  MATCH: (matchId: string) => `/matches/${matchId}`,
  OAUTH_CALLBACK: '/auth/callback',
} as const;

/**
 * Route path patterns (for React Router)
 */
export const ROUTE_PATTERNS = {
  HOME: '/',
  SETS: '/sets',
  SET_DETAIL: '/sets/:author/:setName/:version',
  CARD_DETAIL: '/cards/:cardId',
  SEARCH: '/search',
  CARD_EDITOR: '/cards/editor',
  TOURNAMENTS: '/tournaments',
  TOURNAMENT_DETAIL: '/tournaments/:id',
  DECKS: '/decks',
  DECK_DETAIL: '/decks/:id',
  MATCH: '/matches/:matchId',
  OAUTH_CALLBACK: '/auth/callback',
} as const;

