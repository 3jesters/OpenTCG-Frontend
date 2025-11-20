/**
 * OpenTCG Frontend - Delete Deck Hook
 * Custom hook for deleting decks with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { deleteDeck, getDeckById } from '../../infrastructure/api';

/**
 * Hook to delete a deck
 */
export const useDeleteDeck = (): UseMutationResult<void, Error, { id: string; tournamentId?: string }> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }) => deleteDeck(id),
    onSuccess: (_, variables) => {
      // Remove the deck from cache
      queryClient.removeQueries({ queryKey: ['decks', variables.id] });
      // Invalidate decks list queries
      queryClient.invalidateQueries({ queryKey: ['decks'] });
      // If tournamentId provided, invalidate that specific query too
      if (variables.tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['decks', variables.tournamentId] });
      }
    },
  });
};

