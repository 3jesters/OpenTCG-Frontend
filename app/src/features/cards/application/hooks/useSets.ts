/**
 * OpenTCG Frontend - Set Data Hooks
 * Custom hooks for fetching set data with React Query
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  UseQueryResult,
  UseQueryOptions,
  UseMutationResult,
} from '@tanstack/react-query';
import { getSets, getAvailableSets, loadSets } from '../../infrastructure/api';
import {
  GetSetsResponse,
  LoadCardsRequest,
  LoadCardsResponse,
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

/**
 * Hook to load card sets into memory
 */
export const useLoadSets = (): UseMutationResult<LoadCardsResponse, Error, LoadCardsRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: LoadCardsRequest) => loadSets(request),
    onSuccess: () => {
      // Invalidate queries to refetch loaded sets and cards
      queryClient.invalidateQueries({ queryKey: ['sets', 'loaded'] });
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      // Invalidate all loaded cards query to refresh the dropdown
      queryClient.invalidateQueries({ queryKey: ['cards', 'all-loaded'] });
    },
  });
};


