/**
 * OpenTCG Frontend - React Query Configuration
 */

import { QueryClient } from '@tanstack/react-query';
import { APP_CONFIG } from '../shared/constants';

/**
 * Create and configure the React Query client
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: APP_CONFIG.QUERY_STALE_TIME, // 5 minutes
      gcTime: APP_CONFIG.QUERY_CACHE_TIME, // 10 minutes (formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 0,
    },
  },
});

