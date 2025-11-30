/**
 * OpenTCG Frontend - Matches List Hook
 * Custom hook for fetching matches with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getMatches } from '../../infrastructure/api';
import { Match } from '../../domain/entities/Match';
import { MatchState } from '../../domain/types/match.types';

/**
 * Hook to get matches for a tournament, optionally filtered by state and username
 */
export const useMatches = (
  tournamentId: string,
  state?: MatchState,
  username?: string | null,
  options?: Omit<
    UseQueryOptions<{ matches: Match[]; count: number }, Error>,
    'queryKey' | 'queryFn'
  >
): UseQueryResult<{ matches: Match[]; count: number }, Error> => {
  return useQuery({
    queryKey: ['matches', tournamentId, state, username],
    queryFn: () => getMatches(tournamentId, state, username || undefined),
    enabled: !!tournamentId,
    staleTime: 5 * 1000, // 5 seconds (matches update frequently)
    refetchInterval: 10 * 1000, // Poll every 10 seconds for open matches
    ...options,
  });
};

