/**
 * OpenTCG Frontend - Tournament Detail Hook
 * Custom hook for fetching tournament by ID with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getTournamentById } from '../../infrastructure/api';
import { GetTournamentResponse } from '../../domain/types/tournament.types';

/**
 * Hook to get tournament by ID
 */
export const useTournament = (
  id: string,
  options?: Omit<UseQueryOptions<GetTournamentResponse, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<GetTournamentResponse, Error> => {
  return useQuery({
    queryKey: ['tournaments', id],
    queryFn: () => getTournamentById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

