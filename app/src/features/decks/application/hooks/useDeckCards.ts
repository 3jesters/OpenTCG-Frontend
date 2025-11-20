/**
 * OpenTCG Frontend - Deck Cards Hook
 * Custom hook for fetching deck cards with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getDeckCards } from '../../infrastructure/api';
import { DeckCard } from '../../domain/types/deck.types';

/**
 * Hook to get deck cards (lightweight endpoint)
 */
export const useDeckCards = (
  id: string,
  options?: Omit<UseQueryOptions<DeckCard[], Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<DeckCard[], Error> => {
  return useQuery({
    queryKey: ['decks', id, 'cards'],
    queryFn: () => getDeckCards(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

