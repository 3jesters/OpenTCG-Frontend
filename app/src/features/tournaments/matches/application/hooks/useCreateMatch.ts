/**
 * OpenTCG Frontend - Create Match Hook
 * Custom hook for creating matches with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { createMatch } from '../../infrastructure/api';
import { Match } from '../../domain/entities/Match';
import { CreateMatchRequest } from '../../domain/types/match.types';

/**
 * Hook to create a new match
 */
export const useCreateMatch = (): UseMutationResult<
  Match,
  Error,
  CreateMatchRequest
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMatch,
    onSuccess: (data) => {
      // Invalidate matches list queries to refetch
      queryClient.invalidateQueries({ queryKey: ['matches', data.tournamentId] });
      // Invalidate all matches queries for this tournament
      queryClient.invalidateQueries({ queryKey: ['matches', data.tournamentId, undefined] });
    },
  });
};

