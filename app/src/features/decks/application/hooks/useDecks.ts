/**
 * OpenTCG Frontend - Decks List Hook
 * Custom hook for fetching decks with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getDecks } from '../../infrastructure/api';
import { Deck as DeckEntity } from '../../domain/entities/Deck';

/**
 * Hook to get all decks, optionally filtered by tournament
 */
export const useDecks = (
  tournamentId?: string,
  options?: Omit<UseQueryOptions<{ decks: DeckEntity[]; count: number }, Error>, 'queryKey' | 'queryFn'>
): UseQueryResult<{ decks: DeckEntity[]; count: number }, Error> => {
  return useQuery({
    queryKey: ['decks', tournamentId],
    queryFn: () => getDecks(tournamentId),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};

