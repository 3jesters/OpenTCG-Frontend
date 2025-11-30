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

interface ActionPanelProps {
  availableActions: string[];
  isPlayerTurn: boolean;
  selectedCardInstance?: string | null;
  selectedCardId?: string | null;
  playerState?: PlayerState;
  onAction: (actionType: PlayerActionType | string, actionData: Record<string, unknown>) => void;
  onClearSelection?: () => void;
  isLoading?: boolean;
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
  selectedCardInstance: _selectedCardInstance,
  selectedCardId,
  playerState,
  onAction,
  onClearSelection,
  isLoading = false,
}) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    type: string;
    data: Record<string, unknown>;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<PokemonPosition | null>(null);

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
          playerState.bench.forEach((pokemon, index) => {
            targets.push({
              position: `BENCH_${index}` as PokemonPosition,
              label: `Bench ${index + 1} (${pokemon.cardId})`,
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
          playerState.bench.forEach((pokemon, index) => {
            targets.push({
              position: `BENCH_${index}` as PokemonPosition,
              label: `Bench ${index + 1} (${pokemon.cardId})`,
            });
          });
        }
        break;

      case PlayerActionType.RETREAT:
        // Can retreat to any bench Pokemon
        if (playerState.bench && playerState.bench.length > 0) {
          playerState.bench.forEach((pokemon, index) => {
            targets.push({
              position: `BENCH_${index}` as PokemonPosition,
              label: `Bench ${index + 1} (${pokemon.cardId})`,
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
          playerState.bench.forEach((pokemon, index) => {
            targets.push({
              position: `BENCH_${index}` as PokemonPosition,
              label: `Bench ${index + 1}`,
            });
          });
        }
    }

    return targets;
  };

  const handleAction = (actionType: string) => {
    setErrorMessage(null);
    const requirements = getActionRequirements(actionType);
    const actionData: Record<string, unknown> = {};

    // Validate card selection for actions that need it
    if (requirements.needsCard && !selectedCardId) {
      setErrorMessage(`Please select a card first: ${requirements.description}`);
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
          setErrorMessage('Bench is full (max 5 Pokemon)');
          clearError();
          return;
        }
        actionData.cardId = selectedCardId;
        // Show bench position selection
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetModal(true);
        return;

      case PlayerActionType.EVOLVE_POKEMON:
        actionData.cardId = selectedCardId;
        // Show target selection (which Pokemon to evolve)
        setPendingAction({ type: actionType, data: actionData });
        setShowTargetModal(true);
        return;

      case PlayerActionType.RETREAT:
        // Check if there are bench Pokemon to retreat to
        const retreatTargets = getAvailableTargets(actionType);
        if (retreatTargets.length === 0) {
          setErrorMessage('No bench Pokemon available to retreat to');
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

      case PlayerActionType.ATTACK:
        // Attack doesn't need card selection, but may need target
        break;

      case PlayerActionType.DRAW_CARD:
      case PlayerActionType.DRAW_INITIAL_CARDS:
      case PlayerActionType.APPROVE_MATCH:
      case PlayerActionType.END_TURN:
      case PlayerActionType.COMPLETE_INITIAL_SETUP:
        // No additional data needed
        break;

      default:
        // For other actions, include selected card if available
        if (selectedCardId) {
          actionData.cardId = selectedCardId;
        }
    }

    // Actions that need confirmation
    const confirmActions = [PlayerActionType.CONCEDE, PlayerActionType.ATTACK];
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
    setPendingAction(null);
    setSelectedTarget(null);
  };

  const confirmTarget = () => {
    if (!pendingAction || !selectedTarget) {
      setErrorMessage('Please select a target');
      clearError();
      return;
    }

    const actionData = {
      ...pendingAction.data,
      target: selectedTarget,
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

            // Show tooltip with requirements
            const tooltip = available
              ? requirements.description || `Execute ${getActionLabel(actionType)}`
              : 'Action not available';

            return (
              <button
                key={actionType}
                onClick={() => handleAction(actionType)}
                disabled={isDisabled || (requirements.needsCard && !selectedCardId)}
                className={`
                  px-4 py-2 rounded-lg font-medium text-sm transition-all relative
                  ${
                    available && hasRequiredCard
                      ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }
                  ${isLoading ? 'opacity-50 cursor-wait' : ''}
                  ${
                    requirements.needsCard && !selectedCardId && available
                      ? 'ring-2 ring-yellow-400'
                      : ''
                  }
                `}
                title={tooltip}
              >
                {getActionLabel(actionType)}
                {requirements.needsCard && !selectedCardId && available && (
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
