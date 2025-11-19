/**
 * OpenTCG Frontend - Set Data Hooks
 * Custom hooks for fetching set data with React Query
 */

import {
  useQuery,
  useMutation,
  UseQueryResult,
  UseMutationResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getSets, loadSets } from '../../infrastructure/api';
import {
  GetSetsResponse,
  LoadCardsRequest,
  LoadCardsResponse,
} from '../../../../types';
import { queryClient } from '../../../../config/queryClient';

/**
 * Hook to get all available sets
 */
export const useSets = (
  filters?: {
    author?: string;
    official?: boolean;
  },
  options?: Omit<UseQueryOptions<GetSetsResponse, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<GetSetsResponse, Error> => {
  return useQuery({
    queryKey: ['sets', filters],
    queryFn: () => getSets(filters),
    ...options,
  });
};

/**
 * Hook to load card sets (mutation)
 */
export const useLoadSets = (): UseMutationResult<
  LoadCardsResponse,
  Error,
  LoadCardsRequest
> => {
  return useMutation({
    mutationFn: loadSets,
    onSuccess: () => {
      // Invalidate sets query to refetch the list
      queryClient.invalidateQueries({ queryKey: ['sets'] });
    },
  });
};

