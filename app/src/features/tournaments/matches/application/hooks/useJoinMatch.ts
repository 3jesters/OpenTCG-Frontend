/**
 * OpenTCG Frontend - Join Match Hook
 * Custom hook for joining matches with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { joinMatch } from '../../infrastructure/api';
import { Match } from '../../domain/entities/Match';

/**
 * Join match request parameters
 */
export interface JoinMatchParams {
  matchId: string;
  playerId: string;
  deckId: string;
}

/**
 * Hook to join an existing match
 */
export const useJoinMatch = (): UseMutationResult<
  Match,
  Error,
  JoinMatchParams
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ matchId, playerId, deckId }) =>
      joinMatch(matchId, { playerId, deckId }),
    onSuccess: (data) => {
      // Invalidate matches list queries to refetch
      queryClient.invalidateQueries({ queryKey: ['matches', data.tournamentId] });
      // Invalidate all matches queries for this tournament
      queryClient.invalidateQueries({ queryKey: ['matches', data.tournamentId, undefined] });
      // Invalidate specific match query
      queryClient.invalidateQueries({ queryKey: ['matches', data.id] });
    },
  });
};

