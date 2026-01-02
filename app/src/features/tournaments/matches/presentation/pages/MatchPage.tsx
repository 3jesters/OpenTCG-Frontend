/**
 * OpenTCG Frontend - Match Page
 * Main game window component with complete rebuild including click-and-point mechanism
 */

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useMatchState, useMatchActions, useStartMatch, useMatchDecks } from '../../application/hooks';
import { PlayerActionType, PokemonPosition, CoinFlipResult, PlayerIdentifier, MatchState, CoinFlipState } from '../../domain/types/match.types';
import { CardDetail, CardSummary } from '../../../../../types';
import { ActionData } from '../../../../../shared/types/common.types';
import { SelectionState } from '../../domain/types/selection.types';
import { messageStore } from '../../application/state/messageStore';
import { MessageType } from '../../domain/types/messages.types';
import { getSelectionMode, getHighlightableTargets } from '../../application/utils/selectionUtils';
import { CardType } from '../../../../../types';
import { TurnPhase } from '../../domain/types/match.types';
import { MatchStateRouter } from '../components/MatchStateRouter';
import { MatchStatusBar } from '../components/MatchStatusBar';
import { CoinFlip } from '../components/CoinFlip';
import { CoinFlipModal } from '../components/CoinFlipModal';
import { CoinTossResultModal } from '../components/CoinTossResultModal/CoinTossResultModal';
import { CardDetailModal } from '../components/CardDetailModal';
import { MessageQueue } from '../components/MessageQueue';
import { PrizeSelectionModal } from '../components/PrizeSelectionModal';
import { DiscardPileSelectionModal } from '../components/TrainerSelectionModals/DiscardPileSelectionModal';
import { ActivePokemonSelectionModal } from '../components/ActivePokemonSelectionModal';
import { EnergySelectionModal } from '../components/EnergySelectionModal';
import { useAuth } from '../../../../auth/application/hooks';
import { MatchProvider } from '../../application/state/MatchContext';
import { buildSetActivePokemonAction } from '../../application/utils/gameplayActions';
import { normalizeCardId, normalizeActionDataCardIds, normalizeCardIds } from '../../application/utils/cardIdUtils';
import { getRetreatCost, canRetreat, hasEnoughEnergyForRetreat } from '../../application/utils/retreatUtils';
import { EnergyRequirement } from '../../application/utils/attackUtils';
import { StatusEffect } from '../../domain/types/match.types';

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
  const [showPrizeSelection, setShowPrizeSelection] = useState(false);
  const [showCoinFlipModal, setShowCoinFlipModal] = useState(false);
  const [storedCoinFlipState, setStoredCoinFlipState] = useState<CoinFlipState | null>(null); // Store coinFlipState when results appear
  const [showCoinTossResultModal, setShowCoinTossResultModal] = useState(false);
  const [showDiscardPileModal, setShowDiscardPileModal] = useState(false);
  const [discardPileModalTarget, setDiscardPileModalTarget] = useState<'PLAYER' | 'OPPONENT'>('PLAYER');
  const [showActivePokemonSelection, setShowActivePokemonSelection] = useState(false);
  const [showRetreatEnergySelection, setShowRetreatEnergySelection] = useState(false);
  const [pendingRetreatAction, setPendingRetreatAction] = useState<{ target: PokemonPosition; requirement: EnergyRequirement; availableEnergy: string[] } | null>(null);
  const previousCoinTossResultRef = useRef<PlayerIdentifier | null | undefined>(undefined);
  const previousCurrentPlayerRef = useRef<PlayerIdentifier | null | undefined>(undefined);
  const hasInitializedRefsRef = useRef<boolean>(false);
  const justExecutedCoinFlipRef = useRef<boolean>(false); // Track if we just executed a coin flip
  const dismissedLastActionRef = useRef<string | null>(null); // Track which lastAction we've dismissed to prevent reopening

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
    isMyTurn,
    isAiTurn,
    isOpponentAi,
    myPlayerIdentifier,
  } = useMatchState(matchId, playerId, {
    enabled: !!matchId && !!playerId,
    onStateChange: (changes) => {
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
      // Clear selection on error - deselect card and return it to hand
      setSelectionState({
        selectedCardInstance: null,
        selectedCard: null,
        selectionMode: null,
        highlightableTargets: [],
        pendingAction: null,
      });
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
   * Get a clear explanation of why a card cannot be played
   */
  const getCardPlayabilityReason = useCallback(
    (card: CardSummary, availableActions: string[], phase?: TurnPhase): string => {
      const cardType = card.cardType;
      const phaseName = phase ? phase.toLowerCase() : 'current';

      // Check card type and provide specific reasons
      if (cardType === CardType.ENERGY) {
        if (!availableActions.includes(PlayerActionType.ATTACH_ENERGY)) {
          if (phase === TurnPhase.ATTACK || phase === TurnPhase.END) {
            return `Energy cards can only be attached during the Setup phase. You are currently in the ${phaseName} phase.`;
          }
          if (phase === TurnPhase.DRAW) {
            return `Energy cards can only be attached during the Setup phase. Please complete the Draw phase first.`;
          }
          return `Energy cards cannot be attached right now. Energy can only be attached during the Setup phase of your turn.`;
        }
      }

      if (cardType === CardType.POKEMON) {
        const canEvolve = card.evolvesFrom && availableActions.includes(PlayerActionType.EVOLVE_POKEMON);
        const canPlay = availableActions.includes(PlayerActionType.PLAY_POKEMON);
        const canSetActive = availableActions.includes(PlayerActionType.SET_ACTIVE_POKEMON);

        if (!canEvolve && !canPlay && !canSetActive) {
          if (phase === TurnPhase.ATTACK || phase === TurnPhase.END) {
            return `Pokemon cards can only be played during the Setup phase. You are currently in the ${phaseName} phase.`;
          }
          if (phase === TurnPhase.DRAW) {
            return `Pokemon cards can only be played during the Setup phase. Please complete the Draw phase first.`;
          }
          return `This Pokemon cannot be played right now. Pokemon can only be played during the Setup phase of your turn.`;
        }
      }

      if (cardType === CardType.TRAINER) {
        if (!availableActions.includes(PlayerActionType.PLAY_TRAINER)) {
          if (phase === TurnPhase.ATTACK || phase === TurnPhase.END) {
            return `Trainer cards can only be played during the Setup phase. You are currently in the ${phaseName} phase.`;
          }
          if (phase === TurnPhase.DRAW) {
            return `Trainer cards can only be played during the Setup phase. Please complete the Draw phase first.`;
          }
          return `Trainer cards cannot be played right now. Trainers can only be played during the Setup phase of your turn.`;
        }
      }

      // Generic fallback
      return `This card cannot be played right now. It may not be available in the current game phase or you may have already used this action this turn.`;
    },
    []
  );


  /**
   * Handle card click - select card and determine targets
   */
  const handleCardClick = useCallback(
    (cardId: string, instanceKey: string) => {
      if (!currentMatchState) return;

      // Check if this card is already selected - if so, deselect it
      if (selectionState.selectedCardInstance === instanceKey) {
        handleClearSelection();
        messageStore.addMessage(MessageType.INFO, 'Card deselected', {
          title: 'Selection',
        });
        return;
      }

      // Check if this is the active Pokemon being selected
      const isActivePokemon = instanceKey.startsWith('active-');
      
      if (isActivePokemon) {
        // Active Pokemon selection - no mode needed, just highlight it
        // ActionPanel will highlight available actions (ATTACK, RETREAT, USE_ABILITY)
        // Try looking up card with cardId as-is first
        let card = playerDeck.cards.get(cardId);
        
        // If not found, try with normalized cardId (in case of format mismatch)
        // Normalize: convert single dash before number to double dash
        if (!card && cardId) {
          const normalizedCardId = cardId.match(/--\d+$/) 
            ? cardId 
            : cardId.replace(/-(\d+)$/, '--$1');
          if (normalizedCardId !== cardId) {
            card = playerDeck.cards.get(normalizedCardId) || undefined;
          }
        }
        
        // If still not found, try denormalizing (convert double dash to single dash)
        if (!card && cardId) {
          const denormalizedCardId = cardId.replace(/--(\d+)$/, '-$1');
          if (denormalizedCardId !== cardId) {
            card = playerDeck.cards.get(denormalizedCardId) || undefined;
          }
        }
        
        setSelectionState({
          selectedCardInstance: instanceKey,
          selectedCard: card || null,
          selectionMode: null, // No mode for active Pokemon - actions are shown in ActionPanel
          highlightableTargets: [],
          pendingAction: null,
        });
        
        messageStore.addMessage(MessageType.INFO, `Selected active Pokemon. Available actions are highlighted in the action panel.`, {
          title: 'Active Pokemon Selected',
        });
        return;
      }

      // Get card data from player deck
      const card = playerDeck.cards.get(cardId);
      if (!card) {
        messageStore.addMessage(MessageType.WARNING, 'Card data is not available. Please refresh the page if this issue persists.', {
          title: 'Card Selection Error',
        });
        return;
      }

      // Determine selection mode
      const mode = getSelectionMode(card, currentMatchState.availableActions);
      if (!mode) {
        const reason = getCardPlayabilityReason(card, currentMatchState.availableActions, currentMatchState.phase || undefined);
        messageStore.addMessage(MessageType.WARNING, reason, {
          title: 'Cannot Play Card',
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
    [currentMatchState, playerDeck.cards, selectionState.selectedCardInstance, handleClearSelection, getCardPlayabilityReason]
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
        // If clicking a highlighted target that's not in the list, it might be a deselection attempt
        // Check if this is the same instance as the selected card (shouldn't happen, but handle gracefully)
        if (selectionState.selectedCardInstance === targetInstanceKey) {
          handleClearSelection();
          messageStore.addMessage(MessageType.INFO, 'Card deselected', {
            title: 'Selection',
          });
          return;
        }
        
        let errorMessage = 'Invalid target selected. ';
        if (selectionState.highlightableTargets.length === 0) {
          errorMessage += 'No valid targets are available for this action.';
        } else {
          errorMessage += `Please select one of the highlighted targets.`;
        }
        // Clear selection on error - deselect card and return it to hand
        handleClearSelection();
        messageStore.addMessage(MessageType.ERROR, errorMessage, {
          title: 'Invalid Target',
        });
        return;
      }

      // Build action data based on action type
      const actionData: ActionData = {};

      // Add target based on action type
      switch (selectionState.selectionMode) {
        case PlayerActionType.PLAY_POKEMON:
          // Normalize cardId to ensure double dashes before the number (server requirement)
          actionData.cardId = normalizeCardId(selectionState.selectedCard.cardId);
          // Extract bench position from target (e.g., "BENCH_0")
          const benchMatch = targetInstanceKey.match(/BENCH_(\d+)/);
          if (benchMatch) {
            actionData.target = `BENCH_${benchMatch[1]}` as PokemonPosition;
          }
          break;

        case PlayerActionType.EVOLVE_POKEMON:
          // EVOLVE_POKEMON uses evolutionCardId per guide
          // Normalize cardId to ensure double dashes before the number (server requirement)
          actionData.evolutionCardId = normalizeCardId(selectionState.selectedCard.cardId);
          // Target is the Pokemon to evolve (active or bench)
          if (targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          } else if (targetInstanceKey.startsWith('bench-')) {
            // Find pokemon by matching the full instanceKey format: bench-{instanceId}-{cardId}
            // This avoids issues with instanceIds that contain dashes
              const pokemon = currentMatchState.playerState.bench?.find(
              (p) => {
                const expectedInstanceKey = `bench-${p.instanceId}-${p.cardId}`;
                return expectedInstanceKey === targetInstanceKey;
              }
              );
              if (pokemon) {
                actionData.target = pokemon.position;
            } else {
              // Pokemon not found
              handleClearSelection();
              messageStore.addMessage(MessageType.ERROR, 'Could not find target Pokemon. Please try selecting the Pokemon again.', {
                title: 'Target Error',
              });
              return;
            }
          }
          break;

        case PlayerActionType.ATTACH_ENERGY:
          // ATTACH_ENERGY uses energyCardId per guide
          // Normalize cardId to ensure double dashes before the number (server requirement)
          actionData.energyCardId = normalizeCardId(selectionState.selectedCard.cardId);
          // Target is the Pokemon to attach energy to
          if (targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          } else if (targetInstanceKey.startsWith('bench-')) {
            // Find pokemon by matching the full instanceKey format: bench-{instanceId}-{cardId}
            // This avoids issues with instanceIds that contain dashes
              const pokemon = currentMatchState.playerState.bench?.find(
              (p) => {
                const expectedInstanceKey = `bench-${p.instanceId}-${p.cardId}`;
                return expectedInstanceKey === targetInstanceKey;
              }
              );
            
              if (pokemon) {
              // Use position from pokemon if available, otherwise calculate from bench index
              if (pokemon.position) {
                actionData.target = pokemon.position;
              } else {
                // Fallback: calculate position from bench index
                const benchIndex = currentMatchState.playerState.bench?.findIndex(
                  (p) => p.instanceId === pokemon.instanceId
                );
                if (benchIndex !== undefined && benchIndex >= 0 && benchIndex < 5) {
                  actionData.target = `BENCH_${benchIndex}` as PokemonPosition;
                  // Log warning in development
                  if (process.env.NODE_ENV === 'development') {
                    console.warn(
                      `[MatchPage] Pokemon position missing for instanceId ${pokemon.instanceId}, ` +
                      `calculated from bench index: ${actionData.target}`
                    );
                  }
                } else {
                  // Could not determine position
                  handleClearSelection();
                  messageStore.addMessage(MessageType.ERROR, 'Could not determine target Pokemon position. Please try again.', {
                    title: 'Target Error',
                  });
                  return;
                }
              }
            } else {
              // Pokemon not found in bench
              if (process.env.NODE_ENV === 'development') {
                console.error(
                  `[MatchPage] Pokemon not found in bench for targetInstanceKey: ${targetInstanceKey}. ` +
                  `Bench pokemon instanceKeys: ${currentMatchState.playerState.bench?.map(p => `bench-${p.instanceId}-${p.cardId}`).join(', ')}`
                );
              }
              handleClearSelection();
              messageStore.addMessage(MessageType.ERROR, 'Could not find target Pokemon. Please try selecting the Pokemon again.', {
                title: 'Target Error',
              });
              return;
            }
          } else {
            // Target is neither active nor bench
            handleClearSelection();
            messageStore.addMessage(MessageType.ERROR, 'Invalid target. Please select an active Pokemon or a bench Pokemon.', {
              title: 'Target Error',
            });
            return;
          }
          break;

        case PlayerActionType.RETREAT:
          // Target is the bench Pokemon to retreat to
          // Find pokemon by matching the full instanceKey format: bench-{instanceId}-{cardId}
          // This avoids issues with instanceIds that contain dashes
          if (targetInstanceKey.startsWith('bench-')) {
            const pokemon = currentMatchState.playerState.bench?.find(
              (p) => {
                const expectedInstanceKey = `bench-${p.instanceId}-${p.cardId}`;
                return expectedInstanceKey === targetInstanceKey;
              }
            );
            if (pokemon) {
              actionData.target = pokemon.position;
            } else {
              // Pokemon not found
              handleClearSelection();
              messageStore.addMessage(MessageType.ERROR, 'Could not find target Pokemon. Please try selecting the Pokemon again.', {
                title: 'Target Error',
              });
              return;
            }
          }

          // Check retreat cost before executing
          const activePokemon = currentMatchState.playerState.activePokemon;
          if (activePokemon) {
            const activePokemonCard = playerDeck.cards.get(activePokemon.cardId) as CardDetail | undefined;
            const retreatCost = getRetreatCost(activePokemonCard || null);
            const attachedEnergy = activePokemon.attachedEnergy || [];
            const statusEffect = activePokemon.statusEffect || StatusEffect.NONE;

            // Check if can retreat
            if (!canRetreat(activePokemonCard || null, statusEffect)) {
              handleClearSelection();
              messageStore.addMessage(MessageType.ERROR, 'Cannot retreat: Pokemon is paralyzed or cannot retreat.', {
                title: 'Retreat Error',
              });
              return;
            }

            // Check if has enough energy
            if (!hasEnoughEnergyForRetreat(retreatCost, attachedEnergy)) {
              handleClearSelection();
              messageStore.addMessage(MessageType.ERROR, `Cannot retreat: Requires ${retreatCost} Energy card(s), but only ${attachedEnergy.length} attached.`, {
                title: 'Retreat Error',
              });
              return;
            }

            // If retreat cost > 0, show energy selection modal
            if (retreatCost > 0) {
              const requirement: EnergyRequirement = {
                amount: retreatCost,
                energyType: undefined, // Retreat accepts any energy type
                target: 'self',
              };

              setPendingRetreatAction({
                target: actionData.target as PokemonPosition,
                requirement,
                availableEnergy: attachedEnergy,
              });
              setShowRetreatEnergySelection(true);
              handleClearSelection(); // Clear selection while showing modal
              return; // Don't execute yet, wait for energy selection
            }
            // If retreat cost is 0, continue to execute (free retreat)
          }
          break;

        case PlayerActionType.SET_ACTIVE_POKEMON:
          // Normalize cardId to ensure double dashes before the number (server requirement)
          actionData.cardId = normalizeCardId(selectionState.selectedCard.cardId);
          // Target is the active position
          // Handle both placeholder click and existing active Pokemon click
          if (targetInstanceKey === 'ACTIVE_POSITION' || targetInstanceKey.startsWith('active-')) {
            actionData.target = PokemonPosition.ACTIVE;
          }
          break;

        case PlayerActionType.PLAY_TRAINER:
          // Trainer cards use modal-based target selection in ActionPanel
          // This should not be reached via click-and-point, but handle gracefully
          // Clear selection since this action path is not valid for trainer cards
          handleClearSelection();
          messageStore.addMessage(MessageType.INFO, 'Please use the "Play Trainer" button in the action panel to select targets.', {
            title: 'Trainer Card',
          });
          return;

        default:
          // Clear selection on error - deselect card and return it to hand
          handleClearSelection();
          messageStore.addMessage(MessageType.ERROR, `Unknown action type: ${selectionState.selectionMode}. Please try selecting the card again.`, {
            title: 'Action Error',
          });
          return;
      }

      // Validate required fields before executing
      if (selectionState.selectionMode === PlayerActionType.ATTACH_ENERGY) {
        if (!actionData.energyCardId) {
          handleClearSelection();
          messageStore.addMessage(MessageType.ERROR, 'Energy card ID is missing. Please try selecting the energy card again.', {
            title: 'Action Error',
          });
          return;
        }
        if (!actionData.target) {
          handleClearSelection();
          messageStore.addMessage(MessageType.ERROR, 'Target Pokemon is required. Please select a Pokemon to attach energy to.', {
            title: 'Action Error',
          });
          return;
        }
      }

      // Execute action
      try {
        await execute(matchId, playerId, selectionState.selectionMode, actionData);
      } catch (err) {
        // Handle ENERGY_SELECTION_REQUIRED error for RETREAT as fallback
        if (selectionState.selectionMode === PlayerActionType.RETREAT) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          
          // Try to parse error response for ENERGY_SELECTION_REQUIRED
          try {
            // Error message might be a JSON string
            const errorData = JSON.parse(errorMessage);
            if (errorData.error === 'ENERGY_SELECTION_REQUIRED') {
              const requirement: EnergyRequirement = {
                amount: errorData.requirement?.amount || 1,
                energyType: errorData.requirement?.energyType || undefined,
                target: 'self',
              };
              
              setPendingRetreatAction({
                target: actionData.target as PokemonPosition,
                requirement,
                availableEnergy: errorData.availableEnergy || [],
              });
              setShowRetreatEnergySelection(true);
              return; // Don't call onError callback, we're handling it
            }
          } catch {
            // Not JSON, check if message contains ENERGY_SELECTION_REQUIRED
            if (errorMessage.includes('ENERGY_SELECTION_REQUIRED')) {
              // Try to extract from error object if available
              interface ErrorWithResponse {
                response?: {
                  data?: string | { error?: string; requirement?: { amount?: number; energyType?: string }; availableEnergy?: string[] };
                };
              }
              const errorObj = err as ErrorWithResponse;
              if (errorObj.response?.data) {
                try {
                  const errorData = typeof errorObj.response.data === 'string' 
                    ? JSON.parse(errorObj.response.data) 
                    : errorObj.response.data;
                  
                  if (errorData.error === 'ENERGY_SELECTION_REQUIRED') {
                    const requirement: EnergyRequirement = {
                      amount: errorData.requirement?.amount || 1,
                      energyType: errorData.requirement?.energyType || undefined,
                      target: 'self',
                    };
                    
                    setPendingRetreatAction({
                      target: actionData.target as PokemonPosition,
                      requirement,
                      availableEnergy: errorData.availableEnergy || [],
                    });
                    setShowRetreatEnergySelection(true);
                    return; // Don't call onError callback, we're handling it
                  }
                } catch {
                  // Failed to parse, fall through to regular error handling
                }
              }
            }
          }
        }
        // Error handled by onError callback for other cases
      }
    },
    [matchId, playerId, currentMatchState, selectionState, execute, handleClearSelection, playerDeck.cards]
  );

  /**
   * Handle action from ActionPanel (for actions that don't need target selection)
   */
  const handleAction = useCallback(
    async (actionType: string, actionData: ActionData) => {
      if (!matchId || !playerId) return;

      // Check retreat cost before executing RETREAT
      if (actionType === PlayerActionType.RETREAT && actionData.target) {
        const activePokemon = currentMatchState?.playerState?.activePokemon;
        if (activePokemon) {
          const activePokemonCard = playerDeck.cards.get(activePokemon.cardId) as CardDetail | undefined;
          const retreatCost = getRetreatCost(activePokemonCard || null);
          const attachedEnergy = activePokemon.attachedEnergy || [];
          const statusEffect = activePokemon.statusEffect || StatusEffect.NONE;

          // Check if can retreat
          if (!canRetreat(activePokemonCard || null, statusEffect)) {
            messageStore.addMessage(MessageType.ERROR, 'Cannot retreat: Pokemon is paralyzed or cannot retreat.', {
              title: 'Retreat Error',
            });
            return;
          }

          // Check if has enough energy
          if (!hasEnoughEnergyForRetreat(retreatCost, attachedEnergy)) {
            messageStore.addMessage(MessageType.ERROR, `Cannot retreat: Requires ${retreatCost} Energy card(s), but only ${attachedEnergy.length} attached.`, {
              title: 'Retreat Error',
            });
            return;
          }

          // If retreat cost > 0, show energy selection modal
          if (retreatCost > 0) {
            const requirement: EnergyRequirement = {
              amount: retreatCost,
              energyType: undefined, // Retreat accepts any energy type
              target: 'self',
            };

            setPendingRetreatAction({
              target: actionData.target as PokemonPosition,
              requirement,
              availableEnergy: attachedEnergy,
            });
            setShowRetreatEnergySelection(true);
            return; // Don't execute yet, wait for energy selection
          }
          // If retreat cost is 0, continue to execute (free retreat)
        }
      }

      // Normalize all cardIds in actionData before submitting
      const normalizedActionData = normalizeActionDataCardIds(actionData);

      try {
        await execute(matchId, playerId, actionType, normalizedActionData);
      } catch (err) {
        // Handle ENERGY_SELECTION_REQUIRED error for RETREAT as fallback
        if (actionType === PlayerActionType.RETREAT) {
          const errorMessage = err instanceof Error ? err.message : String(err);
          
          // Try to parse error response for ENERGY_SELECTION_REQUIRED
          try {
            // Error message might be a JSON string
            const errorData = JSON.parse(errorMessage);
            if (errorData.error === 'ENERGY_SELECTION_REQUIRED') {
              const requirement: EnergyRequirement = {
                amount: errorData.requirement?.amount || 1,
                energyType: errorData.requirement?.energyType || undefined,
                target: 'self',
              };
              
              setPendingRetreatAction({
                target: actionData.target as PokemonPosition,
                requirement,
                availableEnergy: errorData.availableEnergy || [],
              });
              setShowRetreatEnergySelection(true);
              return; // Don't call onError callback, we're handling it
            }
          } catch {
            // Not JSON, check if message contains ENERGY_SELECTION_REQUIRED
            if (errorMessage.includes('ENERGY_SELECTION_REQUIRED')) {
              // Try to extract from error object if available
              interface ErrorWithResponse {
                response?: {
                  data?: string | { error?: string; requirement?: { amount?: number; energyType?: string }; availableEnergy?: string[] };
                };
              }
              const errorObj = err as ErrorWithResponse;
              if (errorObj.response?.data) {
                try {
                  const errorData = typeof errorObj.response.data === 'string' 
                    ? JSON.parse(errorObj.response.data) 
                    : errorObj.response.data;
                  
                  if (errorData.error === 'ENERGY_SELECTION_REQUIRED') {
                    const requirement: EnergyRequirement = {
                      amount: errorData.requirement?.amount || 1,
                      energyType: errorData.requirement?.energyType || undefined,
                      target: 'self',
                    };
                    
                    setPendingRetreatAction({
                      target: actionData.target as PokemonPosition,
                      requirement,
                      availableEnergy: errorData.availableEnergy || [],
                    });
                    setShowRetreatEnergySelection(true);
                    return; // Don't call onError callback, we're handling it
                  }
                } catch {
                  // Failed to parse, fall through to regular error handling
                }
              }
            }
          }
        }
        // Error handled by onError callback for other cases
      }
    },
    [matchId, playerId, currentMatchState, playerDeck.cards, execute]
  );

  // Handle prize selection
  const handlePrizeSelection = useCallback(
    async (prizeIndex: number) => {
      if (!matchId || !playerId) return;

      try {
        // Draw the selected prize card (prizeIndex is 0-based)
        // IMPORTANT: Check the response phase after prize selection
        const response = await execute(matchId, playerId, PlayerActionType.DRAW_PRIZE, {
          prizeIndex,
        });
        
        // Close prize selection modal immediately on success
        setShowPrizeSelection(false);
        messageStore.addMessage(MessageType.SUCCESS, `Prize ${prizeIndex + 1} drawn to hand`, {
          title: 'Prize Drawn',
        });
        
        // CRITICAL: Check phase AFTER prize selection
        // The modal should ONLY open if phase is SELECT_ACTIVE_POKEMON
        if (response.phase === TurnPhase.SELECT_ACTIVE_POKEMON) {
          const requiresSelection = response.requiresActivePokemonSelection === true;
          const playersRequiringSelection = response.playersRequiringActiveSelection || [];
          const benchPokemon = response.playerState.bench || [];
          
          // Open modal if current player needs to select and has bench Pokemon
          if (requiresSelection && benchPokemon.length > 0) {
            setShowActivePokemonSelection(true);
          } else if (playersRequiringSelection.length > 0) {
            // Opponent needs to select - show waiting state
            setShowActivePokemonSelection(true);
          }
        }
        // If phase is not SELECT_ACTIVE_POKEMON, opponent has no bench Pokemon or match ended
        // No modal needed
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to select prize';
        setErrorMessage(errorMessage);
        messageStore.addMessage(MessageType.ERROR, errorMessage, {
          title: 'Prize Selection Error',
        });
        // Keep modal open on error so user can retry
      }
    },
    [matchId, playerId, execute]
  );

  // Handle showing prize selection modal
  const handleShowPrizeSelection = useCallback(() => {
    if (currentMatchState && currentMatchState.playerState.prizeCardsRemaining > 0) {
      setShowPrizeSelection(true);
    }
  }, [currentMatchState]);

  // Handle active Pokemon selection
  const handleActivePokemonSelection = useCallback(
    async (cardId: string) => {
      if (!matchId || !playerId) return;

      try {
        // Normalize cardId to ensure double dashes before the number (server requirement)
        const normalizedCardId = normalizeCardId(cardId);
        const actionData = buildSetActivePokemonAction(normalizedCardId);
        await execute(matchId, playerId, PlayerActionType.SET_ACTIVE_POKEMON, actionData);
        // Don't close modal immediately - wait for state update to check if phase changed
        messageStore.addMessage(MessageType.SUCCESS, 'Active Pokemon selected', {
          title: 'Pokemon Selected',
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to select active Pokemon';
        setErrorMessage(errorMessage);
        messageStore.addMessage(MessageType.ERROR, errorMessage, {
          title: 'Selection Error',
        });
        // Keep modal open on error so user can retry
      }
    },
    [matchId, playerId, execute]
  );

  // Handle active Pokemon selection modal state
  // NOTE: For attacker - modal opens AFTER prize selection (handled in handlePrizeSelection)
  // NOTE: For opponent - modal opens when polling detects SELECT_ACTIVE_POKEMON phase
  // This effect handles:
  // 1. Opening modal for opponent when they poll and see SELECT_ACTIVE_POKEMON phase
  // 2. Closing modal when phase changes away from SELECT_ACTIVE_POKEMON
  // 3. Updating waiting state when opponent needs to select
  useEffect(() => {
    if (!currentMatchState || !myPlayerIdentifier) return undefined;

    const phase = currentMatchState.phase;
    const requiresSelection = currentMatchState.requiresActivePokemonSelection === true;
    const playersRequiringSelection = currentMatchState.playersRequiringActiveSelection || [];
    const benchPokemon = currentMatchState.playerState.bench || [];

    // Close modal when phase changes away from SELECT_ACTIVE_POKEMON
    if (phase !== TurnPhase.SELECT_ACTIVE_POKEMON) {
      setShowActivePokemonSelection(false);
      return undefined;
    }

    // If we're in SELECT_ACTIVE_POKEMON phase:
    if (phase === TurnPhase.SELECT_ACTIVE_POKEMON) {
      // Close if all players have selected
      if (playersRequiringSelection.length === 0) {
        setShowActivePokemonSelection(false);
        return undefined;
      }

      // Open modal if:
      // 1. Current player needs to select and has bench Pokemon
      // 2. Opponent needs to select (show waiting state)
      // This handles the opponent's polling case (they didn't trigger prize selection)
      if (requiresSelection && benchPokemon.length > 0) {
        // Current player needs to select
        setShowActivePokemonSelection(true);
      } else if (playersRequiringSelection.length > 0) {
        // Opponent needs to select - show waiting state
        setShowActivePokemonSelection(true);
      }
    }

    return undefined;
  }, [currentMatchState, myPlayerIdentifier]);

  // Watch coinFlipState and store it when results appear (separate effect to catch results before they're cleared)
  useEffect(() => {
    if (!currentMatchState) return;
    const coinFlipState = currentMatchState.coinFlipState;
    
    // Store coinFlipState immediately when results appear
    if (coinFlipState && coinFlipState.results.length > 0) {
      setStoredCoinFlipState(coinFlipState);
    } else if (coinFlipState === null && storedCoinFlipState) {
      // State was cleared but we have stored results - keep stored state
      // Don't clear stored state - keep it so modal can show results
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMatchState]);

  // Detect coin flip requirement and auto-open modal
  // Also handles sleep wake-up at turn start and confusion checks
  useEffect(() => {
    if (!currentMatchState || !myPlayerIdentifier) return undefined;

    const coinFlipState = currentMatchState.coinFlipState;
    const activePokemon = currentMatchState.playerState.activePokemon;
    const phase = currentMatchState.phase;
    const isMyTurn = currentMatchState.currentPlayer === myPlayerIdentifier;

    // Check for sleep wake-up requirement at turn start
    const hasSleepCoinFlipState = coinFlipState !== null && 
                                  coinFlipState !== undefined &&
                                  coinFlipState.context === 'STATUS_CHECK' && 
                                  coinFlipState.statusEffect === 'ASLEEP' &&
                                  coinFlipState.status === 'READY_TO_FLIP' &&
                                  coinFlipState.results.length === 0;
    
    const needsSleepWakeUp =
      isMyTurn &&
      phase === TurnPhase.DRAW &&
      activePokemon?.statusEffect === 'ASLEEP' &&
      (coinFlipState === null || coinFlipState === undefined || hasSleepCoinFlipState);

    // Check for general coin flip requirement
    const needsCoinFlip =
      coinFlipState !== null &&
      coinFlipState !== undefined &&
      coinFlipState.status === 'READY_TO_FLIP' &&
      coinFlipState.results.length === 0 &&
      currentMatchState.availableActions.includes('GENERATE_COIN_FLIP');

    // Store coinFlipState when results appear, so we can show them even after server clears it
    // Also check if we just executed a coin flip and results appeared
    if (coinFlipState && coinFlipState.results.length > 0) {
      setStoredCoinFlipState(coinFlipState);
      justExecutedCoinFlipRef.current = false; // Reset flag after capturing results
      // Ensure modal stays open when results appear
      if (!showCoinFlipModal) {
        setShowCoinFlipModal(true);
      }
    } else if (justExecutedCoinFlipRef.current && coinFlipState === null) {
      // We just executed a coin flip but results haven't appeared yet - wait for next update
      // Keep modal open and wait for results
      setShowCoinFlipModal(true);
      return undefined; // Don't continue to closing logic
    }
    if (needsSleepWakeUp || needsCoinFlip) {
      setShowCoinFlipModal(true);
      setStoredCoinFlipState(null); // Reset when opening for new flip
      return undefined;
    } else if (coinFlipState && coinFlipState.results.length > 0) {
      // Results are available, keep modal open to show them
      // User must manually close via Continue/X button
      setShowCoinFlipModal(true);
      return undefined;
    } else if (coinFlipState === null) {
      // No coin flip state - keep modal open if we have stored results (user needs to see them)
      if (storedCoinFlipState && storedCoinFlipState.results.length > 0 && showCoinFlipModal) {
        // Keep modal open - user needs to manually close after seeing results
        return undefined;
      }
      setShowCoinFlipModal(false);
      setStoredCoinFlipState(null); // Reset when closing
      return undefined;
    }

    return undefined;
  }, [currentMatchState, myPlayerIdentifier, showCoinFlipModal, storedCoinFlipState]);

  // Detect coin toss result (for initial setup coin toss)
  // Coin toss happens automatically when the first player confirms during FIRST_PLAYER_SELECTION
  // Also handles migration case: when loading existing matches, server migration may set coinTossResult
  useEffect(() => {
    if (!currentMatchState) return;

    const currentCoinTossResult = currentMatchState.coinTossResult;
    const currentPlayer = currentMatchState.currentPlayer;
    const matchState = currentMatchState.state;
    const previousCoinTossResult = previousCoinTossResultRef.current;
    const hasInitialized = hasInitializedRefsRef.current;

    // Initialize refs on first load
    if (!hasInitialized) {
      previousCoinTossResultRef.current = currentCoinTossResult;
      previousCurrentPlayerRef.current = currentPlayer;
      hasInitializedRefsRef.current = true;
      
      // If coin toss result is already present when page loads:
      // - Opponent confirmed first (new flow)
      // - Server migration fixed inconsistent state (existing matches)
      // Show the modal immediately
      if (currentCoinTossResult !== null && 
          currentCoinTossResult !== undefined && 
          matchState === MatchState.FIRST_PLAYER_SELECTION) {
        setShowCoinTossResultModal(true);
      }
      return;
    }

    // Check if coin toss just happened (only after refs are initialized):
    // - coinTossResult is set (not null/undefined)
    // - previousCoinTossResult was null/undefined (coin toss just occurred)
    // - Match is in FIRST_PLAYER_SELECTION (coin toss happens when first player confirms)
    const coinTossJustHappened =
      currentCoinTossResult !== null &&
      currentCoinTossResult !== undefined &&
      (previousCoinTossResult === null || previousCoinTossResult === undefined) &&
      matchState === MatchState.FIRST_PLAYER_SELECTION;

    if (coinTossJustHappened) {
      setShowCoinTossResultModal(true);
    }

    // Update previous values
    previousCoinTossResultRef.current = currentCoinTossResult;
    previousCurrentPlayerRef.current = currentPlayer;
  }, [currentMatchState]);

  // Handle coin flip action
  const handleCoinFlip = useCallback(async () => {
    if (!matchId || !playerId) return;

    try {
      justExecutedCoinFlipRef.current = true; // Mark that we just executed a coin flip
      const response = await execute(matchId, playerId, PlayerActionType.GENERATE_COIN_FLIP, {});
      
      // Store coinFlipState from response if it has results
      if (response.coinFlipState && response.coinFlipState.results.length > 0) {
        setStoredCoinFlipState(response.coinFlipState);
        setShowCoinFlipModal(true); // Ensure modal stays open
      }
      
      messageStore.addMessage(MessageType.INFO, 'Coin flip executed', {
        title: 'Coin Flip',
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to execute coin flip';
      setErrorMessage(errorMessage);
      messageStore.addMessage(MessageType.ERROR, errorMessage, {
        title: 'Coin Flip Error',
      });
    }
  }, [matchId, playerId, execute]);

  // Display coin flip results when available
  // Also check lastAction for coin flip results and construct coinFlipState if needed
  useEffect(() => {
    if (!currentMatchState?.lastAction) return;

    const lastAction = currentMatchState.lastAction;
    const actionData = lastAction.actionData;
    
    // Reset dismissed flag if this is a new lastAction (different from the dismissed one)
    const lastActionId = lastAction.actionId || `${lastAction.actionType}-${lastAction.timestamp}`;
    if (dismissedLastActionRef.current !== lastActionId) {
      dismissedLastActionRef.current = null; // Reset dismissed flag for new actions
    }
    
    // Type guard for action data with coin flip results
    interface ActionDataWithCoinFlip {
      coinFlipResults?: CoinFlipResult[];
      damage?: number;
      attackFailed?: boolean;
    }
    
    const hasCoinFlipResults = (
      data: ActionData
    ): data is ActionData & ActionDataWithCoinFlip => {
      return (
        typeof data === 'object' &&
        data !== null &&
        'coinFlipResults' in data &&
        Array.isArray((data as ActionDataWithCoinFlip).coinFlipResults)
      );
    };

    if (hasCoinFlipResults(actionData)) {
      const coinFlipResults = actionData.coinFlipResults;
      
      if (coinFlipResults && coinFlipResults.length > 0) {
        // Check if we need to construct a coinFlipState from lastAction
        // This happens when results appear in lastAction but coinFlipState is null or doesn't have results
        const currentCoinFlipState = currentMatchState.coinFlipState;
        const hasResultsInState = (currentCoinFlipState?.results?.length ?? 0) > 0;
        const storedHasResults = (storedCoinFlipState?.results?.length ?? 0) > 0;
        
        // Check if user has already dismissed this lastAction (to prevent reopening after manual close)
        const lastActionId = lastAction.actionId || `${lastAction.actionType}-${lastAction.timestamp}`;
        const wasDismissed = dismissedLastActionRef.current === lastActionId;
        
        // If coinFlipState doesn't have results but lastAction does, construct one
        // Also check if we don't already have stored results (to avoid duplicate modals)
        // And check if user hasn't manually dismissed this action
        if (!hasResultsInState && !storedHasResults && !wasDismissed) {
          // Use current coinFlipState as base if available, otherwise construct from context
          const baseState = currentCoinFlipState || {
            status: 'FLIP_RESULT' as const,
            context: lastAction.actionType === PlayerActionType.ATTACK ? 'ATTACK' as const : 'ABILITY' as const,
            configuration: {
              countType: 'FIXED' as const,
              fixedCount: coinFlipResults.length,
              damageCalculationType: 'BASE_DAMAGE' as const,
              baseDamage: 0,
            },
            results: [],
          };
          
          // Create coinFlipState with results
          const coinFlipStateWithResults: CoinFlipState = {
            ...baseState,
            status: 'FLIP_RESULT',
            results: coinFlipResults,
          };
          
          // Store it and open modal
          setStoredCoinFlipState(coinFlipStateWithResults);
          setShowCoinFlipModal(true);
          justExecutedCoinFlipRef.current = false; // Reset flag
        }
        
        const resultsText = coinFlipResults
          .map((r, idx) => `Flip ${idx + 1}: ${r.result === 'heads' ? 'Heads' : 'Tails'}`)
          .join(', ');

        if (lastAction.actionType === PlayerActionType.ATTACK) {
          const damage = actionData.damage ?? 0;
          const attackFailed = actionData.attackFailed ?? false;

          if (attackFailed) {
            messageStore.addMessage(MessageType.WARNING, `Attack failed! ${resultsText}`, {
              title: 'Attack Result',
            });
          } else {
            messageStore.addMessage(MessageType.SUCCESS, `Attack succeeded! ${resultsText}. Dealt ${damage} damage.`, {
              title: 'Attack Result',
            });
          }
        } else {
          messageStore.addMessage(MessageType.INFO, `Coin flip results: ${resultsText}`, {
            title: 'Coin Flip Results',
          });
        }
      }
    }
  }, [currentMatchState?.lastAction, currentMatchState?.coinFlipState, storedCoinFlipState?.results?.length]);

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
  // Format: "hand-{index}-{cardId}" where cardId may contain dashes
  // Example: "hand-0-pokemon-base-set-v1.0-fire-energy--99"
  const selectedCardId = useMemo(() => {
    if (!selectionState.selectedCardInstance) return null;
    // Find the pattern "hand-{number}-" and extract everything after it
    const match = selectionState.selectedCardInstance.match(/^hand-\d+-(.+)$/);
    return match ? match[1] : selectionState.selectedCard?.cardId || null;
  }, [selectionState.selectedCardInstance, selectionState.selectedCard]);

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
    <MatchProvider matchId={matchId || null} playerId={playerId || null}>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Status Bar */}
        <MatchStatusBar
        state={currentMatchState.state}
        turnNumber={currentMatchState.turnNumber}
        phase={currentMatchState.phase}
        currentPlayer={currentMatchState.currentPlayer}
        isConnected={isPolling}
        isAiTurn={isAiTurn}
        isOpponentAi={isOpponentAi}
      />

      {/* Message Queue */}
      <MessageQueue />

      {/* AI Turn Indicator */}
      {isAiTurn && !isMyTurn && (
        <div className="bg-purple-100 border-l-4 border-purple-500 text-purple-700 p-4 mx-4 mt-4 rounded flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-700"></div>
            <p className="font-semibold">AI is thinking...</p>
          </div>
          <p className="text-sm">The AI player is making its move. Please wait.</p>
        </div>
      )}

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
          tournamentId={null}
          playerCards={playerDeck.cards}
          opponentCards={opponentDeck.cards}
          selectedCardInstance={selectionState.selectedCardInstance}
          selectedCardId={selectedCardId}
          highlightableTargets={selectionState.highlightableTargets}
          isPlayerTurn={isMyTurn || false}
          currentPlayerIdentifier={myPlayerIdentifier}
          onCardClick={handleCardClick}
          onCardDoubleClick={handleCardDoubleClick}
          onTargetClick={handleTargetClick}
          onAction={handleAction}
          onClearSelection={handleClearSelection}
          isLoading={isExecuting}
          onShowPrizeSelection={handleShowPrizeSelection}
          onDiscardPileClick={() => {
            setDiscardPileModalTarget('PLAYER');
            setShowDiscardPileModal(true);
          }}
          onDiscardPileDoubleClick={() => {
            setDiscardPileModalTarget('PLAYER');
            setShowDiscardPileModal(true);
          }}
          onOpponentDiscardPileClick={() => {
            setDiscardPileModalTarget('OPPONENT');
            setShowDiscardPileModal(true);
          }}
          onOpponentDiscardPileDoubleClick={() => {
            setDiscardPileModalTarget('OPPONENT');
            setShowDiscardPileModal(true);
          }}
        />
      </div>

      {/* Card Detail Modal */}
      <CardDetailModal
        isOpen={!!selectedCardDetail}
        onClose={handleCloseCardDetail}
        card={selectedCardDetail}
      />

      {/* State Change Notifications are handled by MessageQueue */}

      {/* Prize Selection Modal */}
      {currentMatchState && (
        <PrizeSelectionModal
          isOpen={showPrizeSelection}
          prizeCards={Array.from({ length: currentMatchState.playerState.prizeCardsRemaining }, (_, i) => `prize-${i}`)}
          playerCards={playerDeck.cards}
          onSelectPrize={handlePrizeSelection}
          onClose={() => setShowPrizeSelection(false)}
        />
      )}

      {/* Coin Flip Modal for gameplay coin flips */}
      {currentMatchState && (
        <CoinFlipModal
          isOpen={showCoinFlipModal}
          coinFlipState={currentMatchState.coinFlipState || storedCoinFlipState || null}
          onFlip={handleCoinFlip}
          onClose={() => {
            // Allow closing - user clicked Continue/X button
            const coinFlipState = currentMatchState.coinFlipState || storedCoinFlipState;
            const shouldClose = !coinFlipState || 
                coinFlipState.context !== 'STATUS_CHECK' || 
                (coinFlipState.context === 'STATUS_CHECK' && coinFlipState.results.length > 0);
            if (shouldClose) {
              setShowCoinFlipModal(false);
              setStoredCoinFlipState(null); // Clear stored state when closing
              
              // Mark this lastAction as dismissed to prevent reopening
              if (currentMatchState?.lastAction) {
                const lastActionId = currentMatchState.lastAction.actionId || 
                  `${currentMatchState.lastAction.actionType}-${currentMatchState.lastAction.timestamp}`;
                dismissedLastActionRef.current = lastActionId;
              }
            }
          }}
          isFlipping={isExecuting}
          myPlayerIdentifier={myPlayerIdentifier || null}
          playerCards={playerDeck.cards}
          opponentCards={opponentDeck.cards}
          playerState={currentMatchState.playerState}
          opponentState={currentMatchState.opponentState}
        />
      )}

      {/* Coin Toss Result Modal (for initial setup) */}
      {currentMatchState && (
        <CoinTossResultModal
          isOpen={showCoinTossResultModal}
          coinTossResult={currentMatchState.coinTossResult || null}
          firstPlayer={currentMatchState.firstPlayer || currentMatchState.currentPlayer || null}
          currentPlayer={currentMatchState.currentPlayer || null}
          myPlayerIdentifier={myPlayerIdentifier || null}
          myUsername={username || null}
          opponentUsername={null} // Opponent username not available in match state response
          onClose={() => setShowCoinTossResultModal(false)}
        />
      )}

      {/* Discard Pile Modal */}
      {currentMatchState && myPlayerIdentifier && (() => {
        const playerDiscardPile = currentMatchState.playerState.discardPile || [];
        const opponentDiscardPile = currentMatchState.opponentState.discardPile || [];
        const discardPileCards = discardPileModalTarget === 'PLAYER' ? playerDiscardPile : opponentDiscardPile;
        
        if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.log('[MatchPage] Discard pile modal data:', {
            target: discardPileModalTarget,
            playerDiscardPile,
            opponentDiscardPile,
            selectedDiscardPile: discardPileCards,
            playerDiscardCount: currentMatchState.playerState.discardCount,
            opponentDiscardCount: currentMatchState.opponentState.discardCount,
          });
        }
        
        return (
          <DiscardPileSelectionModal
            isOpen={showDiscardPileModal}
            targetPlayer={discardPileModalTarget === 'PLAYER' ? myPlayerIdentifier : (myPlayerIdentifier === PlayerIdentifier.PLAYER1 ? PlayerIdentifier.PLAYER2 : PlayerIdentifier.PLAYER1)}
            playerState={currentMatchState.playerState}
            opponentState={currentMatchState.opponentState}
            playerCards={playerDeck.cards}
            opponentCards={opponentDeck.cards}
            discardPileCards={discardPileCards}
            onSelect={() => {}} // No-op for viewing
            onClose={() => setShowDiscardPileModal(false)}
            onCardDoubleClick={handleCardDoubleClick}
            title={discardPileModalTarget === 'PLAYER' ? 'Discard Pile' : "Opponent's Discard Pile"}
            description={discardPileModalTarget === 'PLAYER' 
              ? 'View all cards in your discard pile'
              : "View all cards in opponent's discard pile"}
            allowMultiple={false}
          />
        );
      })()}

      {/* Active Pokemon Selection Modal */}
      {currentMatchState && myPlayerIdentifier && (
        <ActivePokemonSelectionModal
          isOpen={showActivePokemonSelection}
          benchPokemon={currentMatchState.playerState.bench || []}
          playerCards={playerDeck.cards}
          playersRequiringSelection={currentMatchState.playersRequiringActiveSelection || []}
          myPlayerIdentifier={myPlayerIdentifier}
          onSelectPokemon={handleActivePokemonSelection}
          onClose={undefined} // Selection is required, no close button
        />
      )}

      {/* Retreat Energy Selection Modal */}
      {showRetreatEnergySelection && pendingRetreatAction && (
        <EnergySelectionModal
          isOpen={showRetreatEnergySelection}
          requirement={pendingRetreatAction.requirement}
          availableEnergy={pendingRetreatAction.availableEnergy}
          playerCards={playerDeck.cards}
          message={`This Pokemon requires discarding ${pendingRetreatAction.requirement.amount} Energy card(s) to retreat`}
          onConfirm={async (selectedEnergyIds) => {
            if (!matchId || !playerId) return;

            try {
              // Normalize energy card IDs before submitting
              const normalizedEnergyIds = normalizeCardIds(selectedEnergyIds);
              // Execute retreat with selected energy IDs
              await execute(matchId, playerId, PlayerActionType.RETREAT, {
                target: pendingRetreatAction.target,
                selectedEnergyIds: normalizedEnergyIds,
              });
              
              // Close modal and reset state
              setShowRetreatEnergySelection(false);
              setPendingRetreatAction(null);
              messageStore.addMessage(MessageType.SUCCESS, 'Retreat successful', {
                title: 'Retreat',
              });
            } catch (err) {
              // Error handled by onError callback
              setShowRetreatEnergySelection(false);
              setPendingRetreatAction(null);
            }
          }}
          onCancel={() => {
            // Cancel energy selection - reset state
            setShowRetreatEnergySelection(false);
            setPendingRetreatAction(null);
          }}
          onCardDoubleClick={handleCardDoubleClick}
        />
      )}
      </div>
    </MatchProvider>
  );
};

export default MatchPage;
