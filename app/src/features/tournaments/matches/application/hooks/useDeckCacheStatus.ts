/**
 * OpenTCG Frontend - Deck Cache Status Hook
 * Utility hook to check if decks are cached for a match
 */

import { useQueryClient } from '@tanstack/react-query';

/**
 * Check if a deck is cached in React Query
 * 
 * @param deckId - Deck ID to check
 * @returns Cache status information
 */
export const useDeckCacheStatus = (deckId: string | null | undefined) => {
  const queryClient = useQueryClient();

  if (!deckId) {
    return {
      isCached: false,
      data: null,
      dataUpdatedAt: null,
    };
  }

  const queryData = queryClient.getQueryData(['deck', deckId]);
  const queryState = queryClient.getQueryState(['deck', deckId]);

  return {
    isCached: !!queryData,
    data: queryData || null,
    dataUpdatedAt: queryState?.dataUpdatedAt || null,
    status: queryState?.status,
    fetchStatus: queryState?.fetchStatus,
  };
};

/**
 * Check if multiple decks are cached
 * 
 * @param deckIds - Array of deck IDs to check
 * @returns Object with cache status for each deck
 */
export const useMultipleDeckCacheStatus = (deckIds: (string | null | undefined)[]) => {
  const queryClient = useQueryClient();

  return deckIds.reduce((acc, deckId) => {
    if (!deckId) {
      acc[deckId || 'null'] = { isCached: false, data: null };
      return acc;
    }

    const queryData = queryClient.getQueryData(['deck', deckId]);
    acc[deckId] = {
      isCached: !!queryData,
      data: queryData || null,
    };
    return acc;
  }, {} as Record<string, { isCached: boolean; data: unknown }>);
};

