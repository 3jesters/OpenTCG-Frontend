/**
 * OpenTCG Frontend - Cancel Match Hook
 * Custom hook for canceling matches with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { cancelMatch } from '../../infrastructure/api';

interface CancelMatchVariables {
  matchId: string;
  playerId: string;
  tournamentId?: string;
}

/**
 * Hook to cancel a match
 * Only allowed when match is in WAITING_FOR_PLAYERS state
 */
export const useCancelMatch = (): UseMutationResult<
  void,
  Error,
  CancelMatchVariables
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ matchId, playerId }) => cancelMatch(matchId, playerId),
    onSuccess: (_, variables) => {
      // Remove the match from cache
      queryClient.removeQueries({ queryKey: ['matchState', variables.matchId] });
      queryClient.removeQueries({ queryKey: ['match', variables.matchId] });
      
      // Invalidate matches list queries
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      
      // If tournamentId provided, invalidate that specific query too
      if (variables.tournamentId) {
        queryClient.invalidateQueries({ 
          queryKey: ['matches', variables.tournamentId] 
        });
      }
    },
  });
};

