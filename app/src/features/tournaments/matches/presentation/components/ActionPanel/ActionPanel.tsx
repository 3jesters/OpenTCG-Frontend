/**
 * OpenTCG Frontend - Action Panel Component
 * Displays available actions and handles action execution with target selection
 */

import React, { useState } from 'react';
import {
  PlayerActionType,
  PlayerState,
  OpponentState,
  PokemonPosition,
  PlayerIdentifier,
  CoinFlipState,
  StatusEffect,
} from '../../../domain/types/match.types';
import { ActionData } from '../../../../../../shared/types/common.types';
import { Attack, CardSummary, CardDetail } from '../../../../../../types';
import { TrainerSelectionRouter } from '../TrainerSelectionModals';
import { AbilitySelectionRouter } from '../AbilitySelectionModals';
import { needsAbilityModal } from '../../../application/utils/abilityCardUtils';
import { getEnergyRequirement } from '../../../application/utils/attackUtils';
import { EnergySelectionModal } from '../EnergySelectionModal';
import { EnergyType } from '../../../../../../types/enums';
import { normalizeCardId, normalizeActionDataCardIds } from '../../../application/utils/cardIdUtils';

// Type guard to check if card has attacks property
const hasAttacks = (card: CardSummary | undefined): card is CardDetail => {
  return card !== undefined && 'attacks' in card && Array.isArray((card as CardDetail).attacks);
};

interface ActionPanelProps {
  availableActions: string[];
  isPlayerTurn: boolean;
  selectedCardInstance?: string | null;
  selectedCardId?: string | null;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>; // Card data from deck (CardSummary can have attacks if it's actually CardDetail)
  opponentCards?: Map<string, CardSummary>; // Opponent card data from deck
  currentPlayerIdentifier?: PlayerIdentifier | null; // Current player's identifier (PLAYER1 or PLAYER2)
  onAction: (actionType: PlayerActionType | string, actionData: ActionData) => void;
  onClearSelection?: () => void;
  isLoading?: boolean;
  onShowPrizeSelection?: () => void; // Callback to show prize selection modal
  coinFlipState?: CoinFlipState | null; // Coin flip state for trainer cards
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
}

/**
 * Get human-readable label for action type
 */
const getActionLabel = (action: string): string => {
  return action
    .split('_')
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Get action requirements (what data is needed)
 */
const getActionRequirements = (actionType: string): {
  needsCard: boolean;
  needsTarget: boolean;
  needsEnergyCard?: boolean;
  needsPokemonCard?: boolean;
  description: string;
} => {
  switch (actionType) {
    case PlayerActionType.ATTACH_ENERGY:
      return {
        needsCard: true,
        needsTarget: true,
        needsEnergyCard: true,
        description: 'Select an energy card and target Pokemon',
      };
    case PlayerActionType.PLAY_POKEMON:
      return {
        needsCard: true,
        needsTarget: true,
        needsPokemonCard: true,
        description: 'Select a Pokemon card and bench position',
      };
    case PlayerActionType.EVOLVE_POKEMON:
      return {
        needsCard: true,
        needsTarget: true,
        needsPokemonCard: true,
        description: 'Select an evolution card and Pokemon to evolve',
      };
    case PlayerActionType.RETREAT:
      return {
        needsCard: false,
        needsTarget: true,
        description: 'Select a bench Pokemon to retreat to',
      };
    case PlayerActionType.PLAY_TRAINER:
      return {
        needsCard: true,
        needsTarget: true, // Trainer cards may need target selection (player + Pokemon position)
        description: 'Select a trainer card and target',
      };
    case PlayerActionType.USE_ABILITY:
      return {
        needsCard: true,
        needsTarget: true,
        description: 'Use ability on selected Pokemon',
      };
    case PlayerActionType.ATTACK:
      return {
        needsCard: false,
        needsTarget: false,
        description: 'Attack with active Pokemon',
      };
    case PlayerActionType.SET_ACTIVE_POKEMON:
      return {
        needsCard: true,
        needsTarget: false,
        needsPokemonCard: true,
        description: 'Select a Pokemon from hand to set as active',
      };
    case PlayerActionType.DRAW_CARD:
      return {
        needsCard: false,
        needsTarget: false,
        description: 'Draw one card from the top of your deck',
      };
    case PlayerActionType.SELECT_PRIZE:
      return {
        needsCard: false,
        needsTarget: false,
        description: 'Select a prize card to add to your hand',
      };
    case PlayerActionType.DRAW_PRIZE:
      return {
        needsCard: false,
        needsTarget: false,
        description: 'Draw a prize card',
      };
    case PlayerActionType.END_TURN:
      return {
        needsCard: false,
        needsTarget: false,
        description: 'End your turn and pass control to opponent',
      };
    default:
      return {
        needsCard: false,
        needsTarget: false,
        description: '',
      };
  }
};

export const ActionPanel: React.FC<ActionPanelProps> = ({
  availableActions,
  isPlayerTurn,
  selectedCardInstance,
  selectedCardId,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  currentPlayerIdentifier,
  onAction,
  onClearSelection,
  isLoading = false,
  onShowPrizeSelection,
  coinFlipState,
  onCardDoubleClick,
}) => {
  // Check if active Pokemon is selected (instance key starts with "active-")
  const isActivePokemonSelected = selectedCardInstance?.startsWith('active-') || false;
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [showTargetPlayerModal, setShowTargetPlayerModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: string;
    data: ActionData;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<PokemonPosition | null>(null);
  const [selectedTargetPlayer, setSelectedTargetPlayer] = useState<PlayerIdentifier | null>(null);
  const [showAttackSelection, setShowAttackSelection] = useState(false);
  const [selectedAttackIndex, setSelectedAttackIndex] = useState<number | null>(null);
  const [showTrainerSelection, setShowTrainerSelection] = useState(false);
  const [selectedTrainerCard, setSelectedTrainerCard] = useState<CardDetail | null>(null);
  const [selectedTrainerInstanceId, setSelectedTrainerInstanceId] = useState<string | undefined>(undefined);
  const [showAbilitySelection, setShowAbilitySelection] = useState(false);
  const [selectedPokemonCard, setSelectedPokemonCard] = useState<CardDetail | null>(null);
  const [selectedPokemonPosition, setSelectedPokemonPosition] = useState<PokemonPosition | null>(null);
  const [showEnergySelection, setShowEnergySelection] = useState(false);
  const [pendingEnergyRequirement, setPendingEnergyRequirement] = useState<{
    requirement: { amount: number | 'all'; energyType?: EnergyType; target: 'self' | 'defending' };
    message: string;
    availableEnergy: string[];
  } | null>(null);
  
  // Get active Pokemon card ID for attack selection from playerCards map
  const activePokemonCardId = playerState?.activePokemon?.cardId;

  const clearError = () => {
    setTimeout(() => setErrorMessage(null), 3000);
  };

  const getAvailableTargets = (actionType?: string, targetPlayer?: PlayerIdentifier | null): Array<{ position: PokemonPosition; label: string }> => {
    const targets: Array<{ position: PokemonPosition; label: string }> = [];

    if (!playerState) return targets;

    switch (actionType) {
      case PlayerActionType.PLAY_TRAINER:
        // For trainer cards, show targets based on selected targetPlayer
        if (targetPlayer && currentPlayerIdentifier) {
          const isTargetingSelf = targetPlayer === currentPlayerIdentifier;
          const stateToUse = isTargetingSelf ? playerState : opponentState;
          
          if (stateToUse) {
            // Add active Pokemon
            if (stateToUse.activePokemon) {
              targets.push({
                position: PokemonPosition.ACTIVE,
                label: `${isTargetingSelf ? 'Your' : "Opponent's"} Active Pokemon`,
              });
            } else {
              // Even if no active Pokemon, allow selecting ACTIVE position
              targets.push({
                position: PokemonPosition.ACTIVE,
                label: `${isTargetingSelf ? 'Your' : "Opponent's"} Active Pokemon (empty)`,
              });
            }
            // Add bench positions (all 5 positions, whether occupied or not)
            for (let i = 0; i < 5; i++) {
              const benchPosition = `BENCH_${i}` as PokemonPosition;
              const benchPokemon = stateToUse.bench?.find(p => p.position === benchPosition);
              if (benchPokemon) {
                targets.push({
                  position: benchPosition,
                  label: `${isTargetingSelf ? 'Your' : "Opponent's"} Bench ${i + 1} (${benchPokemon.cardId})`,
                });
              } else {
                targets.push({
                  position: benchPosition,
                  label: `${isTargetingSelf ? 'Your' : "Opponent's"} Bench ${i + 1} (empty)`,
                });
              }
            }
          } else if (!isTargetingSelf && !opponentState) {
            // If targeting opponent but opponentState is not available, show error
            // This will be handled by the UI showing "No valid targets available"
          }
        }
        break;
      case PlayerActionType.ATTACH_ENERGY:
        // Can attach to active or bench Pokemon
        if (playerState.activePokemon) {
          targets.push({ position: PokemonPosition.ACTIVE, label: 'Active Pokemon' });
        }
        if (playerState.bench) {
          playerState.bench.forEach((pokemon) => {
            targets.push({
              position: pokemon.position,
              label: `Bench ${pokemon.position.replace('BENCH_', '')} (${pokemon.cardId})`,
            });
          });
        }
        break;

      case PlayerActionType.PLAY_POKEMON:
        // Can only play to empty bench positions (max 5)
        const benchCount = playerState.bench?.length || 0;
        for (let i = benchCount; i < 5; i++) {
          targets.push({
            position: `BENCH_${i}` as PokemonPosition,
            label: `Bench Position ${i + 1} (empty)`,
          });
        }
        break;

      case PlayerActionType.EVOLVE_POKEMON:
        // Can evolve active or bench Pokemon
        if (playerState.activePokemon) {
          targets.push({ 
            position: PokemonPosition.ACTIVE, 
            label: `Active Pokemon (${playerState.activePokemon.cardId})` 
          });
        }
        if (playerState.bench) {
          playerState.bench.forEach((pokemon) => {
            targets.push({
              position: pokemon.position,
              label: `Bench ${pokemon.position.replace('BENCH_', '')} (${pokemon.cardId})`,
            });
          });
        }
        break;

      case PlayerActionType.ATTACK:
        // For attacks that need target selection, show opponent's active and bench
        // Note: opponentState is not available in ActionPanel, so we show generic targets
        // The backend will handle actual target validation
        targets.push({ position: PokemonPosition.ACTIVE, label: 'Opponent Active Pokemon' });
        // Add bench positions (opponent may have up to 5 bench Pokemon)
        for (let i = 0; i < 5; i++) {
          targets.push({
            position: `BENCH_${i}` as PokemonPosition,
            label: `Opponent Bench ${i + 1}`,
          });
        }
        break;

      case PlayerActionType.RETREAT:
        // Can retreat to any bench Pokemon
        if (playerState.bench && playerState.bench.length > 0) {
          playerState.bench.forEach((pokemon) => {
            targets.push({
              position: pokemon.position,
              label: `Bench ${pokemon.position.replace('BENCH_', '')} (${pokemon.cardId})`,
            });
          });
        }
        break;

      default:
        // Default: show active and bench
        if (playerState.activePokemon) {
          targets.push({ position: PokemonPosition.ACTIVE, label: 'Active Pokemon' });
        }
        if (playerState.bench) {
          playerState.bench.forEach((pokemon) => {
            targets.push({
              position: pokemon.position,
              label: `Bench ${pokemon.position.replace('BENCH_', '')}`,
            });
          });
        }
    }

    return targets;
  };

  const handleAction = (actionType: string) => {
    setErrorMessage(null);
    const requirements = getActionRequirements(actionType);
    let actionData: Record<string, unknown> = {};

    // Validate card selection for actions that need it
    if (requirements.needsCard && !selectedCardId) {
      setErrorMessage(`Please select a card from your hand first. ${requirements.description}`);
      clearError();
      // Don't clear selection here - user hasn't selected a card yet
      return;
    }

    // Build action data based on action type
    switch (actionType) {
      case PlayerActionType.ATTACH_ENERGY:
        if (!selectedCardId) {
          setErrorMessage('Please select an energy card to attach.');
          clearError();
          return;
        }
        actionData.energyCardId = normalizeCardId(selectedCardId);
        // Show target selection
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetModal(true);
        return;

      case PlayerActionType.PLAY_POKEMON:
        // Check if bench has space
        const benchTargets = getAvailableTargets(actionType);
        if (benchTargets.length === 0) {
          setErrorMessage('Cannot play Pokemon: Your bench is full (maximum 5 Pokemon allowed). Retreat or knock out a Pokemon first.');
          clearError();
          return;
        }
        actionData.cardId = selectedCardId;
        // Show bench position selection
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetModal(true);
        return;

      case PlayerActionType.EVOLVE_POKEMON:
        if (!selectedCardId) {
          setErrorMessage('Please select an evolution card.');
          clearError();
          return;
        }
        actionData.evolutionCardId = normalizeCardId(selectedCardId);
        // Show target selection (which Pokemon to evolve)
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetModal(true);
        return;

      case PlayerActionType.RETREAT:
        // Check if there are bench Pokemon to retreat to
        const retreatTargets = getAvailableTargets(actionType);
        if (retreatTargets.length === 0) {
          setErrorMessage('Cannot retreat: You have no Pokemon on your bench to retreat to. You need at least one Pokemon on your bench to retreat.');
          clearError();
          return;
        }
        // Show bench Pokemon selection
        setPendingAction({ type: actionType, data: {} });
        setShowTargetModal(true);
        return;

      case PlayerActionType.PLAY_TRAINER:
        if (!selectedCardId) {
          setErrorMessage('Please select a trainer card to play.');
          clearError();
          return;
        }
        actionData.cardId = normalizeCardId(selectedCardId);
        // Get trainer card details
        if (playerCards) {
          // Try looking up with normalized cardId first, then fallback to original
          const normalizedCardId = normalizeCardId(selectedCardId);
          let card = playerCards.get(normalizedCardId);
          if (!card) {
            card = playerCards.get(selectedCardId);
          }
          
          if (!card) {
            if (process.env.NODE_ENV === 'development') {
              // eslint-disable-next-line no-console
              console.error('[ActionPanel] PLAY_TRAINER - Card not found in playerCards map:', selectedCardId);
              // eslint-disable-next-line no-console
              console.log('[ActionPanel] PLAY_TRAINER - Available cardIds:', Array.from(playerCards.keys()));
            }
            setErrorMessage(`Card ${selectedCardId} not found. Please try selecting the card again.`);
            clearError();
            // Clear selection on error
            if (onClearSelection) {
              onClearSelection();
            }
            return;
          }
          
          // Type guard to check if card is CardDetail with trainerEffects
          const isCardDetail = (c: CardSummary | undefined): c is CardDetail => {
            return c !== undefined && 'trainerEffects' in c;
          };
          
          if (isCardDetail(card)) {
            // Check that trainerEffects array has at least one effect
            const hasValidEffects = card.trainerEffects && Array.isArray(card.trainerEffects) && card.trainerEffects.length > 0;
            if (hasValidEffects) {
              // Use instanceId from the card object to ensure only one instance is played
              setSelectedTrainerCard(card);
              setSelectedTrainerInstanceId(card.instanceId); // Store instanceId from card object
              setShowTrainerSelection(true);
              return;
            } else if (process.env.NODE_ENV === 'development') {
              // eslint-disable-next-line no-console
              console.warn('[ActionPanel] PLAY_TRAINER - Card has no trainerEffects or empty array:', card);
            }
          } else if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.warn('[ActionPanel] PLAY_TRAINER - Card is not CardDetail (no trainerEffects property):', card);
          }
        } else if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.error('[ActionPanel] PLAY_TRAINER - playerCards is null/undefined');
        }
        // Fallback to old behavior if no trainerEffects or empty array
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetPlayerModal(true);
        return;

      case PlayerActionType.SET_ACTIVE_POKEMON:
        if (!selectedCardId) {
          setErrorMessage('Please select a Pokemon card.');
          clearError();
          return;
        }
        actionData.cardId = normalizeCardId(selectedCardId);
        break;

      case PlayerActionType.USE_ABILITY:
        if (!selectedCardId) {
          setErrorMessage('Please select a Pokemon with an ability to use.');
          clearError();
          return;
        }

        // Get the card details to check ability
        // Try looking up with the cardId as-is first
        let pokemonCard = playerCards?.get(selectedCardId) as CardDetail | undefined;
        
        // If not found, try with normalized cardId (in case of format mismatch)
        // Normalize: convert single dash before number to double dash
        if (!pokemonCard && selectedCardId) {
          const normalizedCardId = selectedCardId.match(/--\d+$/) 
            ? selectedCardId 
            : selectedCardId.replace(/-(\d+)$/, '--$1');
          if (normalizedCardId !== selectedCardId) {
            pokemonCard = playerCards?.get(normalizedCardId) as CardDetail | undefined;
          }
        }
        
        // If still not found, try denormalizing (convert double dash to single dash)
        if (!pokemonCard && selectedCardId) {
          const denormalizedCardId = selectedCardId.replace(/--(\d+)$/, '-$1');
          if (denormalizedCardId !== selectedCardId) {
            pokemonCard = playerCards?.get(denormalizedCardId) as CardDetail | undefined;
          }
        }
        
        if (!pokemonCard || !pokemonCard.ability) {
          setErrorMessage('Selected Pokemon does not have an ability.');
          clearError();
          // Clear selection on error
          if (onClearSelection) {
            onClearSelection();
          }
          return;
        }

        // Extract target position from selectedCardInstance
        let pokemonPosition: PokemonPosition = PokemonPosition.ACTIVE;
        if (selectedCardInstance) {
          if (selectedCardInstance.startsWith('active-')) {
            pokemonPosition = PokemonPosition.ACTIVE;
          } else if (selectedCardInstance.startsWith('bench-')) {
            // Bench Pokemon - extract instance ID and find position
            const benchInstanceMatch = selectedCardInstance.match(/bench-([^-]+)-/);
            if (benchInstanceMatch && playerState?.bench) {
              const pokemon = playerState.bench.find(
                (p) => p.instanceId === benchInstanceMatch[1]
              );
              if (pokemon) {
                pokemonPosition = pokemon.position;
              } else {
                setErrorMessage('Could not determine bench position for selected Pokemon.');
                clearError();
                // Clear selection on error
                if (onClearSelection) {
                  onClearSelection();
                }
                return;
              }
            } else {
              setErrorMessage('Could not determine Pokemon position. Please select the Pokemon again.');
              clearError();
              // Clear selection on error
              if (onClearSelection) {
                onClearSelection();
              }
              return;
            }
          }
        }

        // Check if ability needs user input (modal)
        const needsModal = needsAbilityModal(
          pokemonCard.ability.activationType,
          pokemonCard.ability.effects
        );

        if (needsModal) {
          // Show ability selection modal
          setSelectedPokemonCard(pokemonCard);
          setSelectedPokemonPosition(pokemonPosition);
          setShowAbilitySelection(true);
          return; // Don't execute action yet, wait for selections
        } else {
          // No modal needed - submit directly
          actionData.cardId = normalizeCardId(selectedCardId);
          actionData.target = pokemonPosition;
        }
        break;

      case PlayerActionType.SELECT_PRIZE:
        // Show prize selection modal
        if (onShowPrizeSelection) {
          onShowPrizeSelection();
          return; // Don't execute action yet, wait for prize selection
        }
        setErrorMessage('Prize selection is not available');
        clearError();
        return;

      case PlayerActionType.ATTACK:
        // Check if active Pokemon is selected or if we should use active Pokemon
        if (!playerState?.activePokemon?.cardId) {
          setErrorMessage('No active Pokemon to attack with. Please select your active Pokemon first.');
          clearError();
          return;
        }
        
        // Get card data from playerCards map (already loaded from deck)
        const activeCard = playerState.activePokemon.cardId 
          ? playerCards?.get(playerState.activePokemon.cardId)
          : undefined;
        
        // Type guard: check if card has attacks property
        if (hasAttacks(activeCard) && activeCard.attacks && activeCard.attacks.length > 0) {
          setShowAttackSelection(true);
          return; // Don't execute action yet, wait for attack selection
        }
        
        // If card data is not loaded yet, show loading message
        if (!activeCard && playerState.activePokemon.cardId) {
          setErrorMessage('Loading Pokemon attacks... Please try again in a moment.');
          clearError();
          return;
        }
        
        // If no attacks available, show error
        setErrorMessage('Active Pokemon has no attacks available');
        clearError();
        return;

      case PlayerActionType.DRAW_CARD:
      case PlayerActionType.DRAW_INITIAL_CARDS:
      case PlayerActionType.APPROVE_MATCH:
      case PlayerActionType.END_TURN:
      case PlayerActionType.COMPLETE_INITIAL_SETUP:
        // No additional data needed - use empty object
        actionData = {};
        break;

      default:
        // For other actions, include selected card if available
        if (selectedCardId) {
          actionData.cardId = normalizeCardId(selectedCardId);
        }
    }

    // Actions that need confirmation (ATTACK confirmation happens after attack selection)
    const confirmActions = [PlayerActionType.CONCEDE];
    if (confirmActions.includes(actionType as PlayerActionType)) {
      setPendingAction({ type: actionType, data: actionData });
      setShowConfirmModal(true);
    } else {
      // Normalize all cardIds in actionData before submitting
      const normalizedActionData = normalizeActionDataCardIds(actionData);
      onAction(actionType, normalizedActionData);
      if (onClearSelection) {
        onClearSelection();
      }
    }
  };

  const confirmAction = () => {
    if (!pendingAction) return;

    // Energy selection should have already been handled in handleAttackSelection
    // If we reach here, energy was already selected or not required
    // Execute action normally
    // Normalize all cardIds in actionData before submitting
    const normalizedActionData = normalizeActionDataCardIds(pendingAction.data);
    onAction(pendingAction.type, normalizedActionData);
    setShowConfirmModal(false);
    setPendingAction(null);
    if (onClearSelection) {
      onClearSelection();
    }
  };

  const cancelAction = () => {
    setShowConfirmModal(false);
    setShowTargetModal(false);
    setShowTargetPlayerModal(false);
    setShowAttackSelection(false);
    setShowEnergySelection(false);
    setPendingAction(null);
    setPendingEnergyRequirement(null);
    setSelectedTarget(null);
    setSelectedTargetPlayer(null);
    setSelectedAttackIndex(null);
  };

  const handleTargetPlayerSelection = (targetPlayer: PlayerIdentifier) => {
    setSelectedTargetPlayer(targetPlayer);
    setShowTargetPlayerModal(false);
    // Now show Pokemon position selection
    setShowTargetModal(true);
  };

  // Check if attack needs a target based on attack effects
  const attackNeedsTarget = (attack: Attack): boolean => {
    if (!attack.effects || attack.effects.length === 0) {
      return false; // No effects, defaults to active Pokemon
    }
    
    // Check if any effect requires a target selection (bench Pokemon)
    return attack.effects.some((effect) => {
      // If target is "bench" or "opponent_bench", user needs to select
      return effect.target === 'bench' || effect.target === 'opponent_bench';
    });
  };

  // Handle attack selection
  const handleAttackSelection = (attackIndex: number) => {
    // Get active Pokemon card from playerCards map
    const activeCard = activePokemonCardId 
      ? playerCards?.get(activePokemonCardId)
      : undefined;
    
    // Type guard: check if card has attacks property
    if (!hasAttacks(activeCard) || !activeCard.attacks || !activeCard.attacks[attackIndex]) {
      setErrorMessage('Invalid attack selection');
      clearError();
      return;
    }

    const selectedAttack = activeCard.attacks[attackIndex];
    setSelectedAttackIndex(attackIndex);
    setShowAttackSelection(false);

    // Check if energy selection is required
    const energyRequirement = getEnergyRequirement(selectedAttack);
    
    if (energyRequirement) {
      // Get attached energy from active Pokemon
      const attachedEnergy = playerState?.activePokemon?.attachedEnergy || [];
      
      // Filter by energy type if required
      let availableEnergy = attachedEnergy;
      if (energyRequirement.energyType) {
        availableEnergy = attachedEnergy.filter((energyId) => {
          const card = playerCards?.get(energyId);
          if (!card || !('energyType' in card)) return false;
          return (card as CardDetail).energyType === energyRequirement.energyType;
        });
      }
      
      // Show energy selection modal immediately
      setPendingEnergyRequirement({
        requirement: energyRequirement,
        message: `This attack requires discarding ${energyRequirement.amount === 'all' ? 'all' : energyRequirement.amount} ${energyRequirement.energyType || ''} Energy card(s)`,
        availableEnergy,
      });
      
      // Store pending action for after energy selection
      const actionData: ActionData = { attackIndex };
      
      // Check if target is needed (for after energy selection)
      if (attackNeedsTarget(selectedAttack)) {
        setPendingAction({
          type: PlayerActionType.ATTACK,
          data: actionData,
        });
      } else {
        setPendingAction({ type: PlayerActionType.ATTACK, data: actionData });
      }
      
      setShowEnergySelection(true);
      return;
    }

    // No energy selection required, proceed with normal flow
    // Check if target is needed
    if (attackNeedsTarget(selectedAttack)) {
      // Show target selection for bench Pokemon
      setPendingAction({
        type: PlayerActionType.ATTACK,
        data: { attackIndex },
      });
      setShowTargetModal(true);
    } else {
      // No target needed, execute attack directly
      // For attacks on active Pokemon or random, no target selection needed
      const actionData: ActionData = {
        attackIndex,
      };
      
      // Actions that need confirmation
      const confirmActions = [PlayerActionType.ATTACK];
      if (confirmActions.includes(PlayerActionType.ATTACK)) {
        setPendingAction({ type: PlayerActionType.ATTACK, data: actionData });
        setShowConfirmModal(true);
      } else {
        // Normalize all cardIds in actionData before submitting
        const normalizedActionData = normalizeActionDataCardIds(actionData);
        onAction(PlayerActionType.ATTACK, normalizedActionData);
        if (onClearSelection) {
          onClearSelection();
        }
      }
    }
  };

  const confirmTarget = () => {
    if (!pendingAction || !selectedTarget) {
      const actionLabel = pendingAction ? getActionLabel(pendingAction.type) : 'this action';
      setErrorMessage(`Please select a target before confirming ${actionLabel.toLowerCase()}.`);
      clearError();
      return;
    }

    // For trainer cards, also require targetPlayer
    if (pendingAction.type === PlayerActionType.PLAY_TRAINER && !selectedTargetPlayer) {
      setErrorMessage('Please select a target player first.');
      clearError();
      return;
    }

    // Ensure target is always included and is a string
    const actionData: ActionData = {
      ...pendingAction.data,
      target: String(selectedTarget),
    };

    // Add targetPlayer for trainer cards
    if (pendingAction.type === PlayerActionType.PLAY_TRAINER && selectedTargetPlayer) {
      actionData.targetPlayer = selectedTargetPlayer;
    }

    // Actions that need confirmation after target selection
    const confirmActions = [PlayerActionType.ATTACK];
    if (confirmActions.includes(pendingAction.type as PlayerActionType)) {
      setShowTargetModal(false);
      setShowConfirmModal(true);
      setPendingAction({ ...pendingAction, data: actionData });
    } else {
      onAction(pendingAction.type, actionData);
      setShowTargetModal(false);
      setPendingAction(null);
      setSelectedTarget(null);
      setSelectedTargetPlayer(null);
      setSelectedAttackIndex(null);
      if (onClearSelection) {
        onClearSelection();
      }
    }
  };


  /**
   * Check if an action is blocked by status effects
   */
  const isActionBlockedByStatus = (actionType: string): { blocked: boolean; reason?: string } => {
    // Only ATTACK action can be blocked by status effects
    if (actionType !== PlayerActionType.ATTACK) {
      return { blocked: false };
    }

    if (!playerState?.activePokemon) {
      return { blocked: false };
    }

    const statusEffect = playerState.activePokemon.statusEffect;
    const hasCoinFlipState = coinFlipState !== null && coinFlipState !== undefined;

    // ASLEEP: Block ATTACK if no coin flip state exists (must flip coin first)
    if (statusEffect === StatusEffect.ASLEEP) {
      if (!hasCoinFlipState || coinFlipState?.context !== 'STATUS_CHECK') {
        return {
          blocked: true,
          reason: 'Cannot attack while Asleep. Flip a coin to wake up first.',
        };
      }
      // If coin flip state exists, allow attack (coin flip will be required)
      return { blocked: false };
    }

    // PARALYZED: Always block ATTACK
    if (statusEffect === StatusEffect.PARALYZED) {
      return {
        blocked: true,
        reason: 'Cannot attack while Paralyzed.',
      };
    }

    // CONFUSED: Allow ATTACK but coin flip will be required (server will create coin flip state)
    // No blocking needed here, server handles it

    return { blocked: false };
  };

  const isActionAvailable = (action: string): boolean => {
    if (!availableActions.includes(action)) {
      return false;
    }

    // Check if action is blocked by status effects
    const statusBlock = isActionBlockedByStatus(action);
    if (statusBlock.blocked) {
      return false;
    }

    return true;
  };

  if (!isPlayerTurn) {
    return (
      <div className="bg-gray-100 rounded-lg p-4 text-center text-gray-500">
        Waiting for opponent's turn...
      </div>
    );
  }

  const availableTargets = getAvailableTargets(pendingAction?.type, selectedTargetPlayer);

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Available Actions</h3>

        {/* Error Message */}
        {errorMessage && (
          <div className="mb-3 p-2 bg-red-100 border border-red-400 text-red-700 rounded text-sm">
            {errorMessage}
          </div>
        )}

        {/* Selected Card Info */}
        {selectedCardId && (
          <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded flex items-center justify-between">
            <div className="text-sm text-blue-800">
              <span className="font-semibold">Selected:</span> {selectedCardId}
            </div>
            {onClearSelection && (
              <button
                onClick={onClearSelection}
                className="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                Clear
              </button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {Object.values(PlayerActionType).map((actionType) => {
            const available = isActionAvailable(actionType);
            const statusBlock = isActionBlockedByStatus(actionType);
            const isDisabled = !available || isLoading;
            const requirements = getActionRequirements(actionType);
            const hasRequiredCard = !requirements.needsCard || !!selectedCardId;

            // Check if this action is available for active Pokemon (ATTACK, RETREAT, USE_ABILITY)
            const isActivePokemonAction = actionType === PlayerActionType.ATTACK || 
                                         actionType === PlayerActionType.RETREAT || 
                                         actionType === PlayerActionType.USE_ABILITY;
            
            // Highlight active Pokemon actions when active Pokemon is selected
            const shouldHighlight = isActivePokemonSelected && isActivePokemonAction && available;

            // Show tooltip with requirements or status block reason
            const tooltip = statusBlock.blocked
              ? statusBlock.reason || 'Action blocked by status effect'
              : available
              ? requirements.description || `Execute ${getActionLabel(actionType)}`
              : 'Action not available';

            return (
              <button
                key={actionType}
                onClick={() => handleAction(actionType)}
                disabled={isDisabled || (requirements.needsCard && !selectedCardId && !(isActivePokemonSelected && isActivePokemonAction))}
                className={`
                  px-4 py-2 rounded-lg font-medium text-sm transition-all relative
                  ${
                    available && (hasRequiredCard || (isActivePokemonSelected && isActivePokemonAction))
                      ? shouldHighlight
                        ? 'bg-green-600 text-white hover:bg-green-700 active:scale-95 ring-4 ring-green-300 ring-opacity-75'
                        : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                  ${isLoading ? 'opacity-50 cursor-wait' : ''}
                  ${
                    requirements.needsCard && !selectedCardId && available && !isActivePokemonSelected
                      ? 'ring-2 ring-yellow-400'
                      : ''
                  }
                `}
                title={tooltip}
              >
                {getActionLabel(actionType)}
                {requirements.needsCard && !selectedCardId && available && !isActivePokemonSelected && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Action Requirements Hint */}
        {selectedCardId && (
          <div className="mt-3 text-xs text-gray-500">
            💡 Click an action button to execute. Some actions may require target selection.
          </div>
        )}
      </div>

      {/* Attack Selection Modal */}
      {showAttackSelection && (() => {
        const activeCard = activePokemonCardId 
          ? playerCards?.get(activePokemonCardId)
          : undefined;
        
        // Type guard: check if card has attacks property
        if (!hasAttacks(activeCard) || !activeCard.attacks || activeCard.attacks.length === 0) {
          return null;
        }
        
        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[80vh] overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Select Attack
              </h3>
              <p className="text-gray-600 mb-4 text-sm">
                Choose which attack to use with your active Pokemon.
              </p>

              <div className="space-y-3 mb-4">
                {activeCard.attacks.map((attack: Attack, index: number) => (
                <button
                  key={index}
                  onClick={() => handleAttackSelection(index)}
                  className={`
                    w-full px-4 py-3 rounded-lg text-left transition-colors border-2
                    ${
                      selectedAttackIndex === index
                        ? 'bg-blue-600 text-white border-blue-700'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-bold text-base mb-1">{attack.name}</h4>
                      {attack.energyCost && attack.energyCost.length > 0 && (
                        <div className="flex gap-1 flex-wrap mb-2">
                          {attack.energyCost.map((energy: string, i: number) => (
                            <span
                              key={i}
                              className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-gray-200 text-gray-700"
                            >
                              {energy}
                            </span>
                          ))}
                        </div>
                      )}
                      {attack.damage && (
                        <div className="text-sm font-semibold text-red-600 mb-1">
                          Damage: {attack.damage}
                        </div>
                      )}
                      {attack.text && (
                        <p className="text-xs text-gray-600 mt-1">{attack.text}</p>
                      )}
                    </div>
                  </div>
                </button>
                ))}
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelAction}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Target Player Selection Modal (for trainer cards) */}
      {showTargetPlayerModal && pendingAction && currentPlayerIdentifier && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Select Target Player
            </h3>
            <p className="text-gray-600 mb-4">
              Choose which player's Pokemon this trainer card will affect
            </p>

            <div className="space-y-3 mb-4">
              <button
                onClick={() => handleTargetPlayerSelection(currentPlayerIdentifier)}
                className="w-full px-4 py-3 rounded-lg text-left transition-colors border-2 bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300"
              >
                <div className="font-semibold text-gray-800">Your Pokemon</div>
                <div className="text-sm text-gray-600">Target your own Pokemon</div>
              </button>
              <button
                onClick={() => handleTargetPlayerSelection(
                  currentPlayerIdentifier === PlayerIdentifier.PLAYER1 
                    ? PlayerIdentifier.PLAYER2 
                    : PlayerIdentifier.PLAYER1
                )}
                className="w-full px-4 py-3 rounded-lg text-left transition-colors border-2 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300"
              >
                <div className="font-semibold text-gray-800">Opponent's Pokemon</div>
                <div className="text-sm text-gray-600">Target opponent's Pokemon</div>
              </button>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelAction}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Target Selection Modal */}
      {showTargetModal && pendingAction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Select Target
            </h3>
            <p className="text-gray-600 mb-4">
              {getActionRequirements(pendingAction.type).description}
            </p>

            {availableTargets.length > 0 ? (
              <div className="space-y-2 mb-4">
                {availableTargets.map((target) => (
                  <button
                    key={target.position}
                    onClick={() => setSelectedTarget(target.position)}
                    className={`
                      w-full px-4 py-2 rounded-lg text-left transition-colors
                      ${
                        selectedTarget === target.position
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }
                    `}
                  >
                    {target.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                No valid targets available
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelAction}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmTarget}
                disabled={!selectedTarget}
                className={`
                  px-4 py-2 rounded-lg transition-colors
                  ${
                    selectedTarget
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && pendingAction && (() => {
        const targetValue = pendingAction.data.target;
        const hasTarget = targetValue !== undefined && targetValue !== null;
        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Confirm Action
              </h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to {getActionLabel(pendingAction.type).toLowerCase()}?
              </p>
              {pendingAction.data.attackIndex !== undefined && (() => {
                const activeCard = activePokemonCardId 
                  ? playerCards?.get(activePokemonCardId)
                  : undefined;
                
                const attackIndex = pendingAction.data.attackIndex as number;
                
                // Type guard: check if card has attacks property
                if (hasAttacks(activeCard) && activeCard.attacks && activeCard.attacks[attackIndex]) {
                  return (
                    <p className="text-sm text-gray-500 mb-2">
                      Attack: {activeCard.attacks[attackIndex].name}
                    </p>
                  );
                }
                
                return (
                  <p className="text-sm text-gray-500 mb-2">
                    Attack: Attack {attackIndex + 1}
                  </p>
                );
              })()}
              {hasTarget && (
                <p className="text-sm text-gray-500 mb-4">
                  Target: {String(targetValue)}
                </p>
              )}
              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelAction}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmAction}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Trainer Selection Router */}
      {selectedTrainerCard && (
        <TrainerSelectionRouter
          isOpen={showTrainerSelection}
          trainerCard={selectedTrainerCard}
          actualCardId={selectedCardId || undefined} // Use actual cardId from hand/match state
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards as Map<string, CardDetail> | undefined}
          opponentCards={opponentCards as Map<string, CardDetail> | undefined}
          coinFlipState={coinFlipState}
          onComplete={(actionData) => {
            // Add instanceId to actionData to ensure only one instance is played
            // Use instanceId from selectedTrainerCard if available, otherwise use stored instanceId
            if (selectedTrainerCard.instanceId) {
              actionData.instanceId = selectedTrainerCard.instanceId;
            } else if (selectedTrainerInstanceId) {
              actionData.instanceId = selectedTrainerInstanceId;
            }
            onAction(PlayerActionType.PLAY_TRAINER, actionData);
            setShowTrainerSelection(false);
            setSelectedTrainerCard(null);
            setSelectedTrainerInstanceId(undefined);
            if (onClearSelection) {
              onClearSelection();
            }
          }}
          onClose={() => {
            setShowTrainerSelection(false);
            setSelectedTrainerCard(null);
            setSelectedTrainerInstanceId(undefined);
          }}
          onCoinFlip={() => {
            // Coin flip will be handled by MatchPage
            // This is a placeholder - actual coin flip should trigger GENERATE_COIN_FLIP action
          }}
          onCardDoubleClick={onCardDoubleClick}
        />
      )}

      {/* Ability Selection Router */}
      {selectedPokemonCard && selectedPokemonPosition !== null && (
        <AbilitySelectionRouter
          isOpen={showAbilitySelection}
          pokemonCard={selectedPokemonCard}
          pokemonPosition={selectedPokemonPosition}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards as Map<string, CardDetail> | undefined}
          opponentCards={opponentCards as Map<string, CardDetail> | undefined}
          onComplete={(actionData) => {
            // Normalize all cardIds in actionData before submitting
            const normalizedActionData = normalizeActionDataCardIds(actionData);
            onAction(PlayerActionType.USE_ABILITY, normalizedActionData);
            setShowAbilitySelection(false);
            setSelectedPokemonCard(null);
            setSelectedPokemonPosition(null);
            if (onClearSelection) {
              onClearSelection();
            }
          }}
          onClose={() => {
            setShowAbilitySelection(false);
            setSelectedPokemonCard(null);
            setSelectedPokemonPosition(null);
          }}
          onCardDoubleClick={onCardDoubleClick}
        />
      )}

      {/* Energy Selection Modal */}
      {showEnergySelection && pendingEnergyRequirement && pendingAction && (
        <EnergySelectionModal
          isOpen={showEnergySelection}
          requirement={pendingEnergyRequirement.requirement}
          availableEnergy={pendingEnergyRequirement.availableEnergy}
          playerCards={playerCards}
          message={pendingEnergyRequirement.message}
          onConfirm={(selectedEnergyIds) => {
            // Update action data with selected energy IDs
            const updatedActionData: ActionData = {
              ...pendingAction.data,
              selectedEnergyIds,
            };
            
            // Check if target selection is still needed
            if (pendingAction.data.target) {
              // Target already selected, proceed to confirmation
              setPendingAction({ ...pendingAction, data: updatedActionData });
              setShowEnergySelection(false);
              setPendingEnergyRequirement(null);
              setShowConfirmModal(true);
            } else {
              // Check if target is needed
              const activeCard = activePokemonCardId 
                ? playerCards?.get(activePokemonCardId)
                : undefined;
              
              if (hasAttacks(activeCard) && activeCard.attacks && pendingAction.data.attackIndex !== undefined) {
                const attackIndex = pendingAction.data.attackIndex as number;
                const attack = activeCard.attacks[attackIndex];
                
                if (attack && attackNeedsTarget(attack)) {
                  // Need target selection after energy selection
                  setPendingAction({ ...pendingAction, data: updatedActionData });
                  setShowEnergySelection(false);
                  setPendingEnergyRequirement(null);
                  setShowTargetModal(true);
                } else if (attack) {
                  // No target needed, execute attack directly with energy selection
                  onAction(pendingAction.type, updatedActionData);
                  
                  // Reset state
                  setShowEnergySelection(false);
                  setPendingEnergyRequirement(null);
                  setPendingAction(null);
                  if (onClearSelection) {
                    onClearSelection();
                  }
                } else {
                  // Attack not found, fallback: execute attack with energy selection
                  onAction(pendingAction.type, updatedActionData);
                  
                  // Reset state
                  setShowEnergySelection(false);
                  setPendingEnergyRequirement(null);
                  setPendingAction(null);
                  if (onClearSelection) {
                    onClearSelection();
                  }
                }
              } else {
                // Fallback: execute attack with energy selection
                onAction(pendingAction.type, updatedActionData);
                
                // Reset state
                setShowEnergySelection(false);
                setPendingEnergyRequirement(null);
                setPendingAction(null);
                if (onClearSelection) {
                  onClearSelection();
                }
              }
            }
          }}
          onCancel={() => {
            // Cancel energy selection - reset state
            setShowEnergySelection(false);
            setPendingEnergyRequirement(null);
            setPendingAction(null);
            setSelectedAttackIndex(null);
          }}
          onCardDoubleClick={onCardDoubleClick}
        />
      )}
    </>
  );
};

export default ActionPanel;
