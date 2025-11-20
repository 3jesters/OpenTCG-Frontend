/**
 * OpenTCG Frontend - Tournament List Hook
 * Custom hook for fetching tournaments with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getTournaments } from '../../infrastructure/api';
import { GetTournamentsResponse } from '../../domain/types/tournament.types';

/**
 * Hook to get all tournaments
 */
export const useTournaments = (
  options?: Omit<UseQueryOptions<GetTournamentsResponse, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<GetTournamentsResponse, Error> => {
  return useQuery({
    queryKey: ['tournaments'],
    queryFn: getTournaments,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

