/**
 * OpenTCG Frontend - Match Decks Hook
 * Custom hook that combines match state with deck caching
 * Fetches both player and opponent decks with full card details
 * 
 * @example
 * ```tsx
 * function MatchComponent({ matchId, playerId }: { matchId: string; playerId: string }) {
 *   const { matchState, playerDeck, opponentDeck, isLoading, decksCached, isFetching } = useMatchDecks(matchId, playerId);
 * 
 *   // Check cache status
 *   console.log('Decks cached:', decksCached);
 *   console.log('Player deck cached:', playerDeck.isCached);
 *   console.log('Opponent deck cached:', opponentDeck.isCached);
 *   console.log('Currently fetching:', isFetching);
 * 
 *   if (isLoading) return <div>Loading...</div>;
 * 
 *   // Access player's hand cards with full details
 *   const handCardIds = matchState?.playerState.hand || [];
 *   const handCards = handCardIds
 *     .map(cardId => playerDeck.cards.get(cardId))
 *     .filter(Boolean);
 * 
 *   return (
 *     <div>
 *       <h2>Your Hand</h2>
 *       {decksCached && <div>📦 Decks loaded from cache</div>}
 *       {handCards.map(card => (
 *         <CardDisplay key={card.cardId} card={card} />
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 */

import { useMemo } from 'react';
import { useMatchState } from './useMatchState';
import { useDeckWithCards, DeckWithCards } from './useDeckWithCards';
import { MatchStateResponse } from '../../domain/types/match.types';

/**
 * Result of fetching match decks
 */
export interface MatchDecksResult {
  matchState: MatchStateResponse | undefined;
  playerDeck: DeckWithCards;
  opponentDeck: DeckWithCards;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  // Cache status for quick checks
  isFetching: boolean; // True if any query is actively fetching
  decksCached: boolean; // True if both decks are cached
}

/**
 * Hook to get match state and both player/opponent decks with card details
 * Automatically fetches decks when deck IDs are available in match state
 * 
 * Note: All data (match state, decks, and cards) is configured to always
 * refetch on mount, ensuring fresh data when the match page is refreshed
 * or navigated back to.
 * 
 * @param matchId - Match ID
 * @param playerId - Player ID
 * @param options - Options for match state polling and deck fetching
 * @returns Match state, both decks with cards, and loading/error states
 */
export const useMatchDecks = (
  matchId: string | undefined,
  playerId: string | undefined,
  options?: {
    enabled?: boolean;
    pollingInterval?: number;
    onStateUpdate?: (state: MatchStateResponse) => void;
    deckStaleTime?: number;
  }
): MatchDecksResult => {
  const { enabled = true, pollingInterval, onStateUpdate, deckStaleTime } = options || {};

  // Fetch match state
  const matchStateQuery = useMatchState(matchId, playerId, {
    enabled,
    pollingInterval,
    onStateUpdate,
  });

  const matchState = matchStateQuery.data;

  // Extract deck IDs from match state
  const playerDeckId = matchState?.playerDeckId || null;
  const opponentDeckId = matchState?.opponentDeckId || null;

  // Fetch both decks with cards
  const playerDeck = useDeckWithCards(playerDeckId, {
    enabled: enabled && !!playerDeckId,
    staleTime: deckStaleTime,
  });

  const opponentDeck = useDeckWithCards(opponentDeckId, {
    enabled: enabled && !!opponentDeckId,
    staleTime: deckStaleTime,
  });

  // Compute combined loading and error states
  const isLoading = useMemo(() => {
    return (
      matchStateQuery.isLoading ||
      playerDeck.isLoading ||
      opponentDeck.isLoading
    );
  }, [matchStateQuery.isLoading, playerDeck.isLoading, opponentDeck.isLoading]);

  const isError = useMemo(() => {
    return (
      matchStateQuery.isError ||
      playerDeck.isError ||
      opponentDeck.isError
    );
  }, [matchStateQuery.isError, playerDeck.isError, opponentDeck.isError]);

  const error = useMemo(() => {
    return (
      matchStateQuery.error ||
      playerDeck.error ||
      opponentDeck.error ||
      null
    );
  }, [matchStateQuery.error, playerDeck.error, opponentDeck.error]);

  const isFetching = useMemo(() => {
    return (
      matchStateQuery.isFetching ||
      playerDeck.isFetching ||
      opponentDeck.isFetching
    );
  }, [matchStateQuery.isFetching, playerDeck.isFetching, opponentDeck.isFetching]);

  const decksCached = useMemo(() => {
    return playerDeck.isCached && opponentDeck.isCached;
  }, [playerDeck.isCached, opponentDeck.isCached]);

  return {
    matchState,
    playerDeck,
    opponentDeck,
    isLoading,
    isError,
    error,
    isFetching,
    decksCached,
  };
};

