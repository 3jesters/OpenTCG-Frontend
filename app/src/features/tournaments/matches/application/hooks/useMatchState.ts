/**
 * OpenTCG Frontend - Match State Hook
 * Custom hook for fetching and polling match state with state change detection
 * 
 * Follows the match flow guide for polling and state change detection
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMatchState } from '../../infrastructure/api';
import {
  MatchStateResponse,
  MatchState,
} from '../../domain/types/match.types';
import {
  detectStateChanges,
  StateChange,
} from '../utils/stateChangeDetection';
import { getPlayerIdentifier, isMyTurn } from '../utils/playerUtils';

interface UseMatchStateOptions {
  enabled?: boolean;
  pollingInterval?: number;
  onStateUpdate?: (state: MatchStateResponse) => void;
  onStateChange?: (changes: StateChange[]) => void;
}

/**
 * Hook to get and poll match state from a player's perspective
 * 
 * Features:
 * - Automatic polling with state-appropriate intervals
 * - State change detection by comparing consecutive state snapshots
 * - Returns detected state changes
 * - Handles turn detection
 * 
 * Note: This hook is configured to always refetch on mount to ensure
 * fresh data when the match page is refreshed or navigated back to.
 */
export const useMatchState = (
  matchId: string | undefined,
  playerId: string | undefined,
  options?: UseMatchStateOptions
) => {
  const { enabled = true, pollingInterval, onStateUpdate, onStateChange } =
    options || {};
  const [isPolling, setIsPolling] = useState(true);
  const [stateChanges, setStateChanges] = useState<StateChange[]>([]);
  const previousStateRef = useRef<MatchStateResponse | null>(null);
  const onStateUpdateRef = useRef(onStateUpdate);
  const onStateChangeRef = useRef(onStateChange);

  // Update refs when callbacks change
  useEffect(() => {
    onStateUpdateRef.current = onStateUpdate;
    onStateChangeRef.current = onStateChange;
  }, [onStateUpdate, onStateChange]);

  // Determine polling interval based on match state and turn status
  // When it's the current player's turn, poll every 5 seconds (no need for frequent updates)
  // When it's the opponent's turn, poll more frequently to detect when it becomes our turn
  const getPollingInterval = useCallback(
    (state: MatchState | undefined, isMyTurn: boolean): number => {
      if (!state) return pollingInterval || 5000; // Default 5 seconds

    switch (state) {
      case MatchState.PLAYER_TURN:
      case MatchState.BETWEEN_TURNS:
          // If it's my turn, poll every 5 seconds (no need for frequent updates)
          // If it's opponent's turn, poll more frequently to detect turn change
          if (isMyTurn) {
            return pollingInterval || 5000; // 5 seconds when it's my turn
          }
          return pollingInterval || 1500; // 1.5 seconds when waiting for opponent
      case MatchState.WAITING_FOR_PLAYERS:
      case MatchState.DECK_VALIDATION:
      case MatchState.MATCH_APPROVAL:
      case MatchState.PRE_GAME_SETUP:
      case MatchState.DRAWING_CARDS:
      case MatchState.SET_PRIZE_CARDS:
      case MatchState.SELECT_ACTIVE_POKEMON:
      case MatchState.SELECT_BENCH_POKEMON:
      case MatchState.FIRST_PLAYER_SELECTION:
      case MatchState.INITIAL_SETUP:
          return pollingInterval || 5000; // 5 seconds for waiting/setup (per guide)
      case MatchState.MATCH_ENDED:
      case MatchState.CANCELLED:
        return 0; // Stop polling for terminal states
      default:
        return pollingInterval || 5000;
    }
    },
    [pollingInterval]
  );

  const queryResult = useQuery<MatchStateResponse, Error>({
    queryKey: ['matchState', matchId, playerId],
    queryFn: async () => {
      if (!matchId || !playerId) {
        throw new Error('Match ID and Player ID are required');
      }
      return getMatchState(matchId, playerId);
    },
    enabled: enabled && !!matchId && !!playerId,
    staleTime: 1000, // Consider data stale after 1 second (for polling)
    refetchOnMount: 'always', // Always refetch when component mounts
    refetchInterval: (query) => {
      // Only poll if isPolling is true
      if (!isPolling) {
        return false; // Disable polling
      }
      
      const state = query.state.data?.state;
      const currentPlayer = query.state.data?.currentPlayer;
      const isMyTurnNow = currentPlayer && playerId 
        ? isMyTurn(currentPlayer, playerId) 
        : false;
      const interval = getPollingInterval(state, isMyTurnNow);
      
      // Stop polling if interval is 0
      if (interval === 0) {
        setIsPolling(false);
        return false;
      }
      
      return interval;
    },
    refetchIntervalInBackground: true,
    retry: 3,
    retryDelay: (attemptIndex) =>
      Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
  });

  // Detect state changes when new state is received
  useEffect(() => {
    const currentState = queryResult.data;
    if (!currentState) return;

    // Detect changes if we have a previous state
    if (previousStateRef.current) {
      const changes = detectStateChanges(
        previousStateRef.current,
        currentState
      );

      if (changes.length > 0) {
        setStateChanges(changes);

        // Call onStateChange callback
        if (onStateChangeRef.current) {
          onStateChangeRef.current(changes);
        }
      }
    }

    // Update previous state
    previousStateRef.current = currentState;

    // Call onStateUpdate callback
    if (onStateUpdateRef.current) {
      onStateUpdateRef.current(currentState);
    }
  }, [queryResult.data]);

  // Manually refresh state
  const refreshState = useCallback(() => {
    queryResult.refetch();
  }, [queryResult]);

  // Check if it's the current player's turn
  const myTurn = queryResult.data
    ? isMyTurn(queryResult.data.currentPlayer, playerId)
    : false;

  // Get player identifier
  const myPlayerIdentifier = getPlayerIdentifier(playerId);

  return {
    ...queryResult,
    matchState: queryResult.data,
    refreshState,
    isPolling,
    setIsPolling,
    stateChanges,
    isMyTurn: myTurn,
    myPlayerIdentifier,
  };
};

