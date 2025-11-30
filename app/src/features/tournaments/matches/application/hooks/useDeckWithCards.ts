/**
 * OpenTCG Frontend - Deck with Cards Hook
 * Custom hook for fetching deck information and all card details with caching
 */

import { useQuery } from '@tanstack/react-query';
import { getDeckById } from '../../../../decks/infrastructure/api';
import { Deck as DeckEntity } from '../../../../decks/domain/entities/Deck';
import { CardSummary } from '../../../../../types';

/**
 * Result of fetching deck with all card details
 */
export interface DeckWithCards {
  deck: DeckEntity | null;
  cards: Map<string, CardSummary>; // Using CardSummary since we only need imageUrl for display
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  // Cache status indicators
  isFetching: boolean; // True when actively fetching (including background refetch)
  isFetched: boolean; // True if data has been fetched at least once
  dataUpdatedAt: number | undefined; // Timestamp of when data was last updated
  isCached: boolean; // True if data exists in cache (not loading and has data)
}

/**
 * Hook to fetch deck information and all card details
 * Automatically caches deck and card data using React Query
 * 
 * This hook fetches deck information via GET /api/v1/decks/:deckId, which now
 * returns full card details in the card property of each deck card entry.
 * This eliminates the need for separate card API calls - all card information
 * (including images, attacks, abilities) comes from a single deck API call!
 * 
 * Note: This hook is configured to always refetch on mount to ensure
 * fresh data when the match page is refreshed or navigated back to.
 * 
 * @param deckId - Deck ID to fetch (null to disable)
 * @param options - Additional React Query options
 * @returns Deck with cards map, loading/error states, and cache status
 * 
 * @example
 * ```tsx
 * const { deck, cards, isCached, isFetching, dataUpdatedAt } = useDeckWithCards(deckId);
 * 
 * // Check if deck is cached
 * if (isCached) {
 *   console.log('Deck is cached, last updated at:', new Date(dataUpdatedAt));
 * } else if (isFetching) {
 *   console.log('Fetching deck from API...');
 * }
 * 
 * // Access card details directly from the cards map
 * const card = cards.get('pokemon-base-set-v1.0-pikachu--60');
 * if (card) {
 *   console.log('Card image:', card.imageUrl);
 * }
 * ```
 */
export const useDeckWithCards = (
  deckId: string | null | undefined,
  options?: {
    enabled?: boolean;
    staleTime?: number;
  }
): DeckWithCards => {
  const { enabled = true } = options || {};

  // Fetch deck information
  // For match context, we want to refetch on mount to ensure fresh data after page refresh
  const deckQuery = useQuery<DeckEntity, Error>({
    queryKey: ['deck', deckId],
    queryFn: async () => {
      if (!deckId) {
        throw new Error('Deck ID is required');
      }
      return getDeckById(deckId);
    },
    enabled: enabled && !!deckId,
    staleTime: 30 * 1000, // Consider stale after 30 seconds (decks rarely change during match)
    refetchOnMount: 'always', // Always refetch when component mounts (ensures fresh data on page refresh)
  });

  // Extract card details directly from deck response
  // The deck API now returns full card details in the card property of each deck card entry
  // This eliminates the need for separate card API calls!
  // Since CardDetail extends CardSummary, we can use it directly
  const cards = new Map<string, CardSummary>();
  if (deckQuery.data?.cards) {
    let cardsWithData = 0;
    let cardsWithoutData = 0;
    
    deckQuery.data.cards.forEach((deckCard) => {
      // Use card details from deck response if available
      // CardDetail extends CardSummary, so it has all the properties we need
      if (deckCard.card) {
        // Always add the card if it exists, even if imageUrl is missing
        // The GameCard component will handle missing imageUrl with fallback
        cards.set(deckCard.cardId, deckCard.card);
        if (deckCard.card.imageUrl) {
          cardsWithData++;
        } else {
          // Card data exists but missing imageUrl - log for debugging
          console.warn(`[useDeckWithCards] Card ${deckCard.cardId} (${deckCard.card.name || 'unknown'}) missing imageUrl`, deckCard.card);
          cardsWithoutData++;
        }
      } else {
        // Card property is missing - this means the API didn't return full card details
        // This could happen if the backend hasn't been updated yet
        console.warn(`[useDeckWithCards] Deck card ${deckCard.cardId} missing card property. API may not be returning full card details.`);
        cardsWithoutData++;
      }
    });
    
    // Log summary of card extraction
    if (deckQuery.data.cards.length > 0) {
      console.log(`useDeckWithCards: Extracted ${cards.size}/${deckQuery.data.cards.length} cards from deck ${deckId}`, {
        deckId,
        totalCardsInDeck: deckQuery.data.cards.length,
        cardsExtracted: cards.size,
        cardsWithFullData: cardsWithData,
        cardsWithoutData,
        extractedCardIds: Array.from(cards.keys()),
      });
    }
  }

  // Determine loading and error states
  const isLoading = deckQuery.isLoading;
  const isError = deckQuery.isError;
  const error = deckQuery.error || null;

  // Cache status indicators
  const isFetching = deckQuery.isFetching;
  const isFetched = deckQuery.isFetched;
  const dataUpdatedAt = deckQuery.dataUpdatedAt;
  
  // Data is cached if:
  // - We have data (deck and all cards)
  // - Not currently loading
  // - Has been fetched at least once
  const isCached =
    !!deckQuery.data &&
    cards.size > 0 &&
    !isLoading &&
    isFetched;

  return {
    deck: deckQuery.data || null,
    cards,
    isLoading,
    isError,
    error,
    isFetching,
    isFetched,
    dataUpdatedAt,
    isCached,
  };
};

