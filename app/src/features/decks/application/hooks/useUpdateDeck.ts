/**
 * OpenTCG Frontend - Update Deck Hook
 * Custom hook for updating decks with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { updateDeck } from '../../infrastructure/api';
import { Deck as DeckEntity } from '../../domain/entities/Deck';
import { UpdateDeckRequest } from '../../domain/types/deck.types';

/**
 * Hook to update an existing deck
 */
export const useUpdateDeck = (): UseMutationResult<DeckEntity, Error, { id: string; data: UpdateDeckRequest }> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateDeck(id, data),
    onSuccess: (data, variables) => {
      // Invalidate the specific deck query
      queryClient.invalidateQueries({ queryKey: ['decks', variables.id] });
      // Invalidate decks list queries
      queryClient.invalidateQueries({ queryKey: ['decks'] });
      // If deck has tournamentId, invalidate that specific query too
      if (data.tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['decks', data.tournamentId] });
      }
    },
  });
};

