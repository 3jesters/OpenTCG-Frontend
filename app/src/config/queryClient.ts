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

/**
 * Configure specific query keys with custom cache settings
 */
// Loaded sets - cache for entire session
queryClient.setQueryDefaults(['sets', 'loaded'], {
  staleTime: Infinity, // Never consider the data stale
  gcTime: Infinity, // Keep in cache for entire session
  refetchOnMount: false, // Don't refetch when component mounts
  refetchOnWindowFocus: false, // Don't refetch on window focus
  refetchOnReconnect: false, // Don't refetch on reconnect
});

// Available sets - cache for entire session (file system doesn't change during session)
queryClient.setQueryDefaults(['sets', 'available'], {
  staleTime: Infinity, // Never consider the data stale
  gcTime: Infinity, // Keep in cache for entire session
  refetchOnMount: false, // Don't refetch when component mounts
  refetchOnWindowFocus: false, // Don't refetch on window focus
  refetchOnReconnect: false, // Don't refetch on reconnect
});

