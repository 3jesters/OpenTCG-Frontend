/**
 * OpenTCG Frontend - Action Panel Component
 * Displays available actions and handles action execution with target selection
 */

import React, { useState } from 'react';
import {
  PlayerActionType,
  PlayerState,
  PokemonPosition,
} from '../../../domain/types/match.types';
import { ActionData } from '../../../../../../shared/types/common.types';
import { Attack, CardSummary, CardDetail } from '../../../../../../types';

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
  playerCards?: Map<string, CardSummary>; // Card data from deck (CardSummary can have attacks if it's actually CardDetail)
  onAction: (actionType: PlayerActionType | string, actionData: ActionData) => void;
  onClearSelection?: () => void;
  isLoading?: boolean;
  onShowPrizeSelection?: () => void; // Callback to show prize selection modal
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
        needsTarget: false,
        description: 'Select a trainer card',
      };
    case PlayerActionType.USE_ABILITY:
      return {
        needsCard: false,
        needsTarget: false,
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
  playerCards,
  onAction,
  onClearSelection,
  isLoading = false,
  onShowPrizeSelection,
}) => {
  // Check if active Pokemon is selected (instance key starts with "active-")
  const isActivePokemonSelected = selectedCardInstance?.startsWith('active-') || false;
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: string;
    data: ActionData;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<PokemonPosition | null>(null);
  const [showAttackSelection, setShowAttackSelection] = useState(false);
  const [selectedAttackIndex, setSelectedAttackIndex] = useState<number | null>(null);
  
  // Get active Pokemon card ID for attack selection from playerCards map
  const activePokemonCardId = playerState?.activePokemon?.cardId;

  const clearError = () => {
    setTimeout(() => setErrorMessage(null), 3000);
  };

  const getAvailableTargets = (actionType?: string): Array<{ position: PokemonPosition; label: string }> => {
    const targets: Array<{ position: PokemonPosition; label: string }> = [];

    if (!playerState) return targets;

    switch (actionType) {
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
      return;
    }

    // Build action data based on action type
    switch (actionType) {
      case PlayerActionType.ATTACH_ENERGY:
        actionData.energyCardId = selectedCardId;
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
        actionData.evolutionCardId = selectedCardId;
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
        actionData.cardId = selectedCardId;
        break;

      case PlayerActionType.SET_ACTIVE_POKEMON:
        actionData.cardId = selectedCardId;
        break;

      case PlayerActionType.USE_ABILITY:
        if (selectedCardId) {
          actionData.cardId = selectedCardId;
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
          actionData.cardId = selectedCardId;
        }
    }

    // Actions that need confirmation (ATTACK confirmation happens after attack selection)
    const confirmActions = [PlayerActionType.CONCEDE];
    if (confirmActions.includes(actionType as PlayerActionType)) {
      setPendingAction({ type: actionType, data: actionData });
      setShowConfirmModal(true);
    } else {
      onAction(actionType, actionData);
      if (onClearSelection) {
        onClearSelection();
      }
    }
  };

  const confirmAction = () => {
    if (pendingAction) {
      onAction(pendingAction.type, pendingAction.data);
      setShowConfirmModal(false);
      setPendingAction(null);
      if (onClearSelection) {
        onClearSelection();
      }
    }
  };

  const cancelAction = () => {
    setShowConfirmModal(false);
    setShowTargetModal(false);
    setShowAttackSelection(false);
    setPendingAction(null);
    setSelectedTarget(null);
    setSelectedAttackIndex(null);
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
        onAction(PlayerActionType.ATTACK, actionData);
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

    // Ensure target is always included and is a string
    const actionData: ActionData = {
      ...pendingAction.data,
      target: String(selectedTarget),
    };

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
      setSelectedAttackIndex(null);
      if (onClearSelection) {
        onClearSelection();
      }
    }
  };


  const isActionAvailable = (action: string): boolean => {
    return availableActions.includes(action);
  };

  if (!isPlayerTurn) {
    return (
      <div className="bg-gray-100 rounded-lg p-4 text-center text-gray-500">
        Waiting for opponent's turn...
      </div>
    );
  }

  const availableTargets = getAvailableTargets(pendingAction?.type);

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
            const isDisabled = !available || isLoading;
            const requirements = getActionRequirements(actionType);
            const hasRequiredCard = !requirements.needsCard || !!selectedCardId;

            // Check if this action is available for active Pokemon (ATTACK, RETREAT, USE_ABILITY)
            const isActivePokemonAction = actionType === PlayerActionType.ATTACK || 
                                         actionType === PlayerActionType.RETREAT || 
                                         actionType === PlayerActionType.USE_ABILITY;
            
            // Highlight active Pokemon actions when active Pokemon is selected
            const shouldHighlight = isActivePokemonSelected && isActivePokemonAction && available;

            // Show tooltip with requirements
            const tooltip = available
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
    </>
  );
};

export default ActionPanel;
