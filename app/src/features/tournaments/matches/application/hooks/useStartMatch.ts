/**
 * OpenTCG Frontend - Start Match Hook
 * Custom hook for starting a match after coin flip
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { startMatch } from '../../infrastructure/api';
import { Match } from '../../domain/entities/Match';
import { StartMatchRequest } from '../../domain/types/match.types';

interface UseStartMatchOptions {
  onSuccess?: (match: Match) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook to start a match after coin flip
 */
export const useStartMatch = (options?: UseStartMatchOptions) => {
  const { onSuccess, onError } = options || {};
  const queryClient = useQueryClient();

  const mutation = useMutation<Match, Error, { matchId: string; data: StartMatchRequest }>({
    mutationFn: async ({ matchId, data }) => {
      return await startMatch(matchId, data);
    },
    onSuccess: (match, variables) => {
      // Invalidate match state queries to refetch
      queryClient.invalidateQueries({
        queryKey: ['matchState', variables.matchId],
      });
      queryClient.invalidateQueries({
        queryKey: ['matches'],
      });

      if (onSuccess) {
        onSuccess(match);
      }
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }
    },
    retry: 1,
    retryDelay: 1000,
  });

  return {
    startMatch: mutation.mutateAsync,
    isStarting: mutation.isPending,
    error: mutation.error,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};

