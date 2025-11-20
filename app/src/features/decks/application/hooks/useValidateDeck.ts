/**
 * OpenTCG Frontend - Validate Deck Hook
 * Custom hook for validating decks with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { validateDeck } from '../../infrastructure/api';
import { ValidationResult } from '../../domain/types/deck.types';

/**
 * Hook to validate a deck against tournament rules
 */
export const useValidateDeck = (): UseMutationResult<ValidationResult, Error, { id: string; tournamentId: string }> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, tournamentId }) => validateDeck(id, tournamentId),
    onSuccess: (_, variables) => {
      // Invalidate the deck query to refetch with updated validation status
      queryClient.invalidateQueries({ queryKey: ['decks', variables.id] });
      // Invalidate decks list to update validation status in list
      queryClient.invalidateQueries({ queryKey: ['decks', variables.tournamentId] });
    },
  });
};

