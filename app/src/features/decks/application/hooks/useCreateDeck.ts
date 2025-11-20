/**
 * OpenTCG Frontend - Create Deck Hook
 * Custom hook for creating decks with React Query mutations
 */

import {
  useMutation,
  useQueryClient,
  UseMutationResult,
} from '@tanstack/react-query';
import { createDeck } from '../../infrastructure/api';
import { Deck as DeckEntity } from '../../domain/entities/Deck';
import { CreateDeckRequest } from '../../domain/types/deck.types';

/**
 * Hook to create a new deck
 */
export const useCreateDeck = (): UseMutationResult<DeckEntity, Error, CreateDeckRequest> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createDeck,
    onSuccess: (data) => {
      // Invalidate decks list queries to refetch
      queryClient.invalidateQueries({ queryKey: ['decks'] });
      // If deck has tournamentId, invalidate that specific query too
      if (data.tournamentId) {
        queryClient.invalidateQueries({ queryKey: ['decks', data.tournamentId] });
      }
    },
  });
};

