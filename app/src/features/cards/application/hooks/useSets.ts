/**
 * OpenTCG Frontend - Set Data Hooks
 * Custom hooks for fetching set data with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getSets, getAvailableSets } from '../../infrastructure/api';
import {
  GetSetsResponse,
} from '../../../../types';

/**
 * Hook to get all loaded sets (in memory/cache)
 */
export const useSets = (
  filters?: {
    author?: string;
    official?: boolean;
  },
  options?: Omit<UseQueryOptions<GetSetsResponse, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<GetSetsResponse, Error> => {
  return useQuery({
    queryKey: ['sets', 'loaded', filters],
    queryFn: () => getSets(filters),
    ...options,
  });
};

/**
 * Hook to get all available sets from file system (not necessarily loaded)
 */
export const useAvailableSets = (
  filters?: {
    author?: string;
    official?: boolean;
  },
  options?: Omit<UseQueryOptions<GetSetsResponse, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<GetSetsResponse, Error> => {
  return useQuery({
    queryKey: ['sets', 'available', filters],
    queryFn: () => getAvailableSets(filters),
    ...options,
  });
};


