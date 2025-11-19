/**
 * OpenTCG Frontend - Configuration Constants
 * Application-wide configuration values
 */

/**
 * Application configuration
 */
export const APP_CONFIG = {
  NAME: process.env.REACT_APP_NAME || 'OpenTCG',
  ENABLE_ANIMATIONS: process.env.REACT_APP_ENABLE_ANIMATIONS !== 'false',
  
  // Pagination defaults
  DEFAULT_PAGE_SIZE: 50,
  MAX_PAGE_SIZE: 500,
  
  // Search configuration
  SEARCH_DEBOUNCE_MS: 300,
  MIN_SEARCH_LENGTH: 0,
  
  // Card grid responsive columns
  GRID_COLUMNS: {
    MOBILE: 1,
    SM: 2,
    MD: 3,
    LG: 4,
    XL: 5,
  },
  
  // React Query configuration
  QUERY_STALE_TIME: 5 * 60 * 1000, // 5 minutes
  QUERY_CACHE_TIME: 10 * 60 * 1000, // 10 minutes
} as const;

