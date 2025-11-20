/**
 * OpenTCG Frontend - Deck Detail Hook
 * Custom hook for fetching deck by ID with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getDeckById } from '../../infrastructure/api';
import { Deck as DeckEntity } from '../../domain/entities/Deck';

/**
 * Hook to get deck by ID
 */
export const useDeck = (
  id: string,
  options?: Omit<UseQueryOptions<DeckEntity, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<DeckEntity, Error> => {
  return useQuery({
    queryKey: ['decks', id],
    queryFn: () => getDeckById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

