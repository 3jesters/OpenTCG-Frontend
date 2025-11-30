/**
 * OpenTCG Frontend - Match Page
 * Main game window component with complete rebuild including click-and-point mechanism
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useMatchState, useMatchActions, useStartMatch, useMatchDecks } from '../../application/hooks';
import { PlayerActionType, PlayerState, PokemonPosition } from '../../domain/types/match.types';
import { CardSummary, CardDetail } from '../../../../../types';
import { SelectionState } from '../../domain/types/selection.types';
import { messageStore } from '../../application/state/messageStore';
import { MessageType } from '../../domain/types/messages.types';
import { getSelectionMode, getHighlightableTargets } from '../../application/utils/selectionUtils';
import { MatchStateRouter } from '../components/MatchStateRouter';
import { MatchStatusBar } from '../components/MatchStatusBar';
import { CoinFlip } from '../components/CoinFlip';
import { CardDetailModal } from '../components/CardDetailModal';
import { StateChangeNotification } from '../components/StateChangeNotification';
import { MessageQueue } from '../components/MessageQueue';
import { StateChange } from '../../application/utils/stateChangeDetection';
import { PlayerIdentifier } from '../../domain/types/match.types';
import { useAuth } from '../../../../auth/application/hooks';

export const MatchPage: React.FC = () => {
  const { matchId } = useParams<{ matchId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { username } = useAuth();
  // Use username from auth context only (no URL param fallback)
  const playerId = username || undefined;

  // Selection state for click-and-point mechanism
  const [selectionState, setSelectionState] = useState<SelectionState>({
    selectedCardInstance: null,
    selectedCard: null,
    selectionMode: null,
    highlightableTargets: [],
    pendingAction: null,
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCardDetail, setSelectedCardDetail] = useState<CardDetail | null>(null);
  const [stateChanges, setStateChanges] = useState<StateChange[]>([]);

  // Invalidate and refetch all match-related cache on mount
  useEffect(() => {
    if (matchId && playerId) {
      queryClient.invalidateQueries({ queryKey: ['matchState', matchId, playerId] });
      queryClient.refetchQueries({ queryKey: ['matchState', matchId, playerId] });
    }
  }, [matchId, playerId, queryClient]);

  // Get match state and decks with card data
  const {
    matchState,
    playerDeck,
    opponentDeck,
    isLoading: decksLoading,
    isError: decksError,
  } = useMatchDecks(matchId, playerId, {
    enabled: !!matchId && !!playerId,
  });

  // Get match state query for polling status with state change detection
  const {
    matchState: matchStateData,
    isLoading,
    error,
    isPolling,
    stateChanges: detectedChanges,
    isMyTurn,
  } = useMatchState(matchId, playerId, {
    enabled: !!matchId && !!playerId,
    onStateChange: (changes) => {
      setStateChanges(changes);
      // Add messages for state changes
      changes.forEach((change) => {
        messageStore.addMessage(MessageType.STATE_CHANGE, change.description, {
          title: 'State Change',
          details: change.details,
        });
      });
    },
  });

  // Use matchState from useMatchDecks if available, otherwise fallback to matchStateData
  const currentMatchState = matchState || matchStateData;

  const { execute, isExecuting } = useMatchActions({
    onSuccess: () => {
      // Clear selection on success
      setSelectionState({
        selectedCardInstance: null,
        selectedCard: null,
        selectionMode: null,
        highlightableTargets: [],
        pendingAction: null,
      });
      setErrorMessage(null);
      messageStore.addMessage(MessageType.SUCCESS, 'Action executed successfully');
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Failed to execute action');
      messageStore.addMessage(MessageType.ERROR, err.message || 'Failed to execute action', {
        title: 'Action Error',
      });
    },
  });

  const { startMatch, isStarting } = useStartMatch({
    onSuccess: () => {
      setErrorMessage(null);
      messageStore.addMessage(MessageType.SUCCESS, 'Match started successfully');
    },
    onError: (err) => {
      setErrorMessage(err.message || 'Failed to start match');
      messageStore.addMessage(MessageType.ERROR, err.message || 'Failed to start match', {
        title: 'Start Match Error',
      });
    },
  });

  // Clear error message after 5 seconds
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => setErrorMessage(null), 5000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [errorMessage]);

  /**
   * Handle card click - select card and determine targets
   */
  const handleCardClick = useCallback(
    (cardId: string, instanceKey: string) => {
      if (!currentMatchState) return;

      // Get card data from player deck
      const card = playerDeck.cards.get(cardId);
      if (!card) {
        messageStore.addMessage(MessageType.WARNING, 'Card data not available', {
          title: 'Card Selection',
        });
        return;
      }

      // Determine selection mode
      const mode = getSelectionMode(card, currentMatchState.availableActions);
      if (!mode) {
        messageStore.addMessage(MessageType.INFO, 'This card cannot be played right now', {
          title: 'Card Selection',
        });
        return;
      }

      // Calculate highlightable targets
      const targets = getHighlightableTargets(card, mode, currentMatchState.playerState);

      // Update selection state
      setSelectionState({
        selectedCardInstance: instanceKey,
        selectedCard: card,
        selectionMode: mode,
        highlightableTargets: targets,
        pendingAction: null,
      });

      // Provide specific message based on action type
      let message = `Selected ${card.name}. Select a target.`;
      if (mode === PlayerActionType.SET_ACTIVE_POKEMON) {
        message = `Selected ${card.name}. Click the active Pokemon position to set it as your active Pokemon.`;
      } else if (mode === PlayerActionType.PLAY_POKEMON) {
        message = `Selected ${card.name}. Click an empty bench slot to play it.`;
      } else if (mode === PlayerActionType.ATTACH_ENERGY) {
        message = `Selected ${card.name}. Click a Pokemon to attach energy.`;
      } else if (mode === PlayerActionType.EVOLVE_POKEMON) {
        message = `Selected ${card.name}. Click a Pokemon to evolve.`;
      }
      
      messageStore.addMessage(MessageType.INFO, message, {
        title: 'Card Selected',
      });
    },
    [currentMatchState, playerDeck.cards]
  );

  /**
   * Handle target click - execute action with target
   */
  const handleTargetClick = useCallback(
    async (targetInstanceKey: string) => {
      if (!matchId || !playerId || !currentMatchState) return;
      if (!selectionState.selectedCard || !selectionState.selectionMode) return;

      // Validate target is in highlightable targets
      if (!selectionState.highlightableTargets.includes(targetInstanceKey)) {
        messageStore.addMessage(MessageType.ERROR, 'Invalid target selected', {
          title: 'Target Selection',
        });
        return;
      }

      // Build action data based on action type
      const actionData: Record<string, unknown> = {
        cardId: selectionState.selectedCard.cardId,
      };

      // Add target based on action type
      switch (selectionState.selectionMode) {
        case PlayerActionType.PLAY_POKEMON:
          // Extract bench position from target (e.g., "BENCH_0")
          const benchMatch = targetInstanceKey.match(/BENCH_(\d+)/);
          if (benchMatch) {
            actionData.target = `BENCH_${benchMatch[1]}` as PokemonPosition;
          }
          break;

        case PlayerActionType.EVOLVE_POKEMON:
          // Target is the Pokemon to evolve (active or bench)
          if (targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          } else if (targetInstanceKey.startsWith('bench-')) {
            // Extract instance ID from target
            const benchInstanceMatch = targetInstanceKey.match(/bench-([^-]+)-/);
            if (benchInstanceMatch) {
              // Find the bench position
              const pokemon = currentMatchState.playerState.bench?.find(
                (p) => p.instanceId === benchInstanceMatch[1]
              );
              if (pokemon) {
                actionData.target = pokemon.position;
              }
            }
          }
          break;

        case PlayerActionType.ATTACH_ENERGY:
          // Target is the Pokemon to attach energy to
          if (targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          } else if (targetInstanceKey.startsWith('bench-')) {
            const benchInstanceMatch = targetInstanceKey.match(/bench-([^-]+)-/);
            if (benchInstanceMatch) {
              const pokemon = currentMatchState.playerState.bench?.find(
                (p) => p.instanceId === benchInstanceMatch[1]
              );
              if (pokemon) {
                actionData.target = pokemon.position;
              }
            }
          }
          break;

        case PlayerActionType.RETREAT:
          // Target is the bench Pokemon to retreat to
          const retreatMatch = targetInstanceKey.match(/bench-([^-]+)-/);
          if (retreatMatch) {
            const pokemon = currentMatchState.playerState.bench?.find(
              (p) => p.instanceId === retreatMatch[1]
            );
            if (pokemon) {
              actionData.target = pokemon.position;
            }
          }
          break;

        case PlayerActionType.SET_ACTIVE_POKEMON:
          // Target is the active position
          // Handle both placeholder click and existing active Pokemon click
          if (targetInstanceKey === 'ACTIVE_POSITION' || targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          }
          break;

        default:
          messageStore.addMessage(MessageType.ERROR, 'Unknown action type', {
            title: 'Action Error',
          });
          return;
      }

      // Execute action
      try {
        await execute(matchId, playerId, selectionState.selectionMode, actionData);
      } catch (err) {
        // Error handled by onError callback
      }
    },
    [matchId, playerId, currentMatchState, selectionState, execute]
  );

  /**
   * Handle action from ActionPanel (for actions that don't need target selection)
   */
  const handleAction = useCallback(
    async (actionType: string, actionData: Record<string, unknown>) => {
      if (!matchId || !playerId) return;

      try {
        await execute(matchId, playerId, actionType, actionData);
      } catch (err) {
        // Error handled by onError callback
      }
    },
    [matchId, playerId, execute]
  );

  /**
   * Clear selection
   */
  const handleClearSelection = useCallback(() => {
    setSelectionState({
      selectedCardInstance: null,
      selectedCard: null,
      selectionMode: null,
      highlightableTargets: [],
      pendingAction: null,
    });
  }, []);

  /**
   * Handle card double click - show card details
   */
  const handleCardDoubleClick = useCallback(
    (cardId: string) => {
      const cardDetail = playerDeck.cards.get(cardId) || opponentDeck.cards.get(cardId);
      if (cardDetail) {
        setSelectedCardDetail(cardDetail as CardDetail);
      }
    },
    [playerDeck.cards, opponentDeck.cards]
  );

  const handleCloseCardDetail = () => {
    setSelectedCardDetail(null);
  };

  // Extract cardId from instanceKey for ActionPanel
  const selectedCardId = useMemo(() => {
    if (!selectionState.selectedCardInstance) return null;
    const parts = selectionState.selectedCardInstance.split('-');
    return parts.length > 0 ? parts[parts.length - 1] : null;
  }, [selectionState.selectedCardInstance]);

  // Check if playerId is available (user must be authenticated)
  if (!playerId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Authentication Required</div>
          <p className="text-gray-600 mb-4">You must be logged in to view matches.</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if ((isLoading || decksLoading) && !currentMatchState && !error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading match...</p>
        </div>
      </div>
    );
  }

  // Error state
  if ((error || decksError) && !currentMatchState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">Error loading match</div>
          <p className="text-gray-600 mb-4">{error?.message || 'Unknown error occurred'}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // If we still don't have match state after loading, show error
  if (!currentMatchState) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">No match data available</div>
          <p className="text-gray-600 mb-4">Unable to load match state.</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Handle coin flip for PRE_GAME_SETUP
  const handleCoinFlipResult = async (firstPlayer: PlayerIdentifier) => {
    if (!matchId || !playerId) return;
    try {
      await startMatch({ matchId, data: { playerId, firstPlayer } });
    } catch (err) {
      // Error handled by onError callback
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Status Bar */}
      <MatchStatusBar
        state={currentMatchState.state}
        turnNumber={currentMatchState.turnNumber}
        phase={currentMatchState.phase}
        currentPlayer={currentMatchState.currentPlayer}
        isConnected={isPolling}
      />

      {/* Message Queue */}
      <MessageQueue />

      {/* Error Message */}
      {errorMessage && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mx-4 mt-4 rounded">
          <p className="font-semibold">Error</p>
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Coin Flip Modal for PRE_GAME_SETUP */}
      {currentMatchState.state === 'PRE_GAME_SETUP' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <CoinFlip
              onResult={handleCoinFlipResult}
              isFlipping={isStarting}
              disabled={isStarting}
            />
          </div>
        </div>
      )}

      {/* Match State Router */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <MatchStateRouter
          matchState={currentMatchState}
          playerId={playerId}
          playerCards={playerDeck.cards}
          opponentCards={opponentDeck.cards}
          selectedCardInstance={selectionState.selectedCardInstance}
          selectedCardId={selectedCardId}
          highlightableTargets={selectionState.highlightableTargets}
          isPlayerTurn={isMyTurn || false}
          onCardClick={handleCardClick}
          onCardDoubleClick={handleCardDoubleClick}
          onTargetClick={handleTargetClick}
          onAction={handleAction}
          onClearSelection={handleClearSelection}
          isLoading={isExecuting}
        />
      </div>

      {/* Card Detail Modal */}
      <CardDetailModal
        isOpen={!!selectedCardDetail}
        onClose={handleCloseCardDetail}
        card={selectedCardDetail}
      />

      {/* State Change Notifications */}
      <StateChangeNotification
        changes={stateChanges}
        onDismiss={() => setStateChanges([])}
        autoDismissMs={5000}
      />
    </div>
  );
};

export default MatchPage;
