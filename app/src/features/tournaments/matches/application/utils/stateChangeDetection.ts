/**
 * OpenTCG Frontend - State Change Detection Utilities
 * Utilities for detecting changes in match state between polls
 */

import {
  MatchStateResponse,
  ActionSummary,
  PlayerActionType,
  PlayerIdentifier,
  StatusEffect,
} from '../../domain/types/match.types';
import { ActionData } from '../../../../../shared/types/common.types';

/**
 * Types of state changes that can be detected
 */
export type StateChangeType =
  | 'action'
  | 'hp_change'
  | 'card_movement'
  | 'status_change'
  | 'turn_change'
  | 'phase_change'
  | 'resource_change';

/**
 * Detected state change with description and details
 */
export interface StateChange {
  type: StateChangeType;
  description: string;
  details?: ActionData;
}

/**
 * Get human-readable description of an action
 */
export function getActionDescription(action: ActionSummary): string {
  switch (action.actionType) {
    case PlayerActionType.PLAY_TRAINER:
      return 'played a trainer card';
    case PlayerActionType.ATTACH_ENERGY:
      return 'attached energy';
    case PlayerActionType.PLAY_POKEMON:
      return 'played a Pokemon';
    case PlayerActionType.ATTACK:
      return 'attacked';
    case PlayerActionType.EVOLVE_POKEMON:
      return 'evolved a Pokemon';
    case PlayerActionType.RETREAT:
      return 'retreated';
    case PlayerActionType.END_TURN:
      return 'ended their turn';
    case PlayerActionType.DRAW_CARD:
      return 'drew a card';
    case PlayerActionType.DRAW_INITIAL_CARDS:
      return 'drew initial cards';
    case PlayerActionType.APPROVE_MATCH:
      return 'approved the match';
    case PlayerActionType.SET_ACTIVE_POKEMON:
      return 'set active Pokemon';
    case PlayerActionType.USE_ABILITY:
      return 'used an ability';
    case PlayerActionType.COMPLETE_INITIAL_SETUP:
      return 'completed initial setup';
    case PlayerActionType.CONCEDE:
      return 'conceded';
    default:
      return `performed ${action.actionType}`;
  }
}

/**
 * Detect state changes between previous and current match state
 * Compares state snapshots to identify what changed
 */
export function detectStateChanges(
  previous: MatchStateResponse,
  current: MatchStateResponse
): StateChange[] {
  const changes: StateChange[] = [];

  // Check if opponent took an action
  if (
    current.lastAction &&
    (!previous.lastAction ||
      current.lastAction.actionId !== previous.lastAction.actionId)
  ) {
    const actionDescription = getActionDescription(current.lastAction);
    const playerDescription =
      current.lastAction.playerId === PlayerIdentifier.PLAYER1
        ? 'Player 1'
        : 'Player 2';

    changes.push({
      type: 'action',
      description: `${playerDescription} ${actionDescription}`,
      details: {
        actionType: current.lastAction.actionType,
        actionData: current.lastAction.actionData,
        playerId: current.lastAction.playerId,
        timestamp: current.lastAction.timestamp,
      },
    });
  }

  // Check player's active Pokemon HP changes (for poison/burn damage)
  if (
    previous.playerState.activePokemon &&
    current.playerState.activePokemon
  ) {
    const prevHp = previous.playerState.activePokemon.currentHp;
    const currHp = current.playerState.activePokemon.currentHp;

    if (prevHp !== currHp) {
      const diff = currHp - prevHp;
      const prevStatus = previous.playerState.activePokemon.statusEffect;
      const currStatus = current.playerState.activePokemon.statusEffect;
      const poisonDamage = current.playerState.activePokemon.poisonDamageAmount;

      // Check if this is poison damage
      if (diff < 0 && prevStatus === StatusEffect.POISONED && currStatus === StatusEffect.POISONED) {
        changes.push({
          type: 'hp_change',
          description: `Your active Pokemon takes ${Math.abs(diff)} poison damage!`,
          details: {
            instanceId: current.playerState.activePokemon.instanceId,
            previousHp: prevHp,
            currentHp: currHp,
            difference: diff,
            damageType: 'poison',
            poisonDamageAmount: poisonDamage,
          },
        });
      }
      // Check if this is burn damage
      else if (diff < 0 && prevStatus === StatusEffect.BURNED && currStatus === StatusEffect.BURNED) {
        changes.push({
          type: 'hp_change',
          description: `Your active Pokemon takes ${Math.abs(diff)} burn damage!`,
          details: {
            instanceId: current.playerState.activePokemon.instanceId,
            previousHp: prevHp,
            currentHp: currHp,
            difference: diff,
            damageType: 'burn',
          },
        });
      }
      // Check if this is confusion self-damage
      else if (diff < 0 && prevStatus === StatusEffect.CONFUSED && currStatus === StatusEffect.CONFUSED) {
        // Check if last action was ATTACK with confusionFailed
        if (current.lastAction?.actionType === PlayerActionType.ATTACK) {
          const actionData = current.lastAction.actionData as ActionData & { confusionFailed?: boolean; selfDamage?: number };
          if (actionData.confusionFailed && actionData.selfDamage) {
            changes.push({
              type: 'hp_change',
              description: `Confusion attack failed! Your Pokemon takes ${actionData.selfDamage} self-damage.`,
              details: {
                instanceId: current.playerState.activePokemon.instanceId,
                previousHp: prevHp,
                currentHp: currHp,
                difference: diff,
                damageType: 'self-damage',
                selfDamage: actionData.selfDamage,
              },
            });
          }
        }
      }
    }

    // Check status effect changes on player's active Pokemon
    const prevStatus = previous.playerState.activePokemon.statusEffect;
    const currStatus = current.playerState.activePokemon.statusEffect;

    if (prevStatus !== currStatus) {
      if (currStatus === StatusEffect.NONE && prevStatus !== StatusEffect.NONE) {
        // Status effect removed
        changes.push({
          type: 'status_change',
          description: `Your active Pokemon is no longer ${prevStatus}.`,
          details: {
            previousStatus: prevStatus,
            currentStatus: currStatus,
            instanceId: current.playerState.activePokemon.instanceId,
          },
        });
      } else if (currStatus !== StatusEffect.NONE) {
        // Status effect applied
        changes.push({
          type: 'status_change',
          description: `Your active Pokemon is now ${currStatus}.`,
          details: {
            previousStatus: prevStatus,
            currentStatus: currStatus,
            instanceId: current.playerState.activePokemon.instanceId,
          },
        });
      }
    }
  }

  // Check opponent's active Pokemon HP changes
  if (
    previous.opponentState.activePokemon &&
    current.opponentState.activePokemon
  ) {
    const prevHp = previous.opponentState.activePokemon.currentHp;
    const currHp = current.opponentState.activePokemon.currentHp;

    if (prevHp !== currHp) {
      const diff = currHp - prevHp;
      const lastAction = current.lastAction;

      // If the last action was an ATTACK, use the damage value from actionData directly
      if (lastAction?.actionType === PlayerActionType.ATTACK) {
        const actionData = lastAction.actionData as ActionData & {
          damage?: number;
        };
        const attackDamage = actionData.damage;

        if (typeof attackDamage === 'number') {
          changes.push({
            type: 'hp_change',
            description: `Opponent's active Pokemon took ${attackDamage} damage from attack`,
            details: {
              instanceId: current.opponentState.activePokemon.instanceId,
              previousHp: prevHp,
              currentHp: currHp,
              attackDamage,
              source: 'attack',
            },
          });
        } else {
          // Fallback if damage is not present in actionData
          changes.push({
            type: 'hp_change',
            description: `Opponent's active Pokemon ${
              diff > 0 ? 'healed' : 'took'
            } ${Math.abs(diff)} damage`,
            details: {
              instanceId: current.opponentState.activePokemon.instanceId,
              previousHp: prevHp,
              currentHp: currHp,
              difference: diff,
            },
          });
        }
      } else {
        // Non-attack HP changes (poison, burn, healing, etc.) still use HP difference
        changes.push({
          type: 'hp_change',
          description: `Opponent's active Pokemon ${
            diff > 0 ? 'healed' : 'took'
          } ${Math.abs(diff)} damage`,
          details: {
            instanceId: current.opponentState.activePokemon.instanceId,
            previousHp: prevHp,
            currentHp: currHp,
            difference: diff,
          },
        });
      }
    }
  }

  // Check opponent's bench changes
  const prevBenchCount = previous.opponentState.benchCount || previous.opponentState.bench.length;
  const currBenchCount = current.opponentState.benchCount || current.opponentState.bench.length;

  if (prevBenchCount !== currBenchCount) {
    changes.push({
      type: 'card_movement',
      description: `Opponent ${
        currBenchCount > prevBenchCount ? 'played' : 'removed'
      } a Pokemon from bench`,
      details: {
        previousCount: prevBenchCount,
        currentCount: currBenchCount,
      },
    });
  }

  // Check status effect changes on opponent's active Pokemon
  if (
    previous.opponentState.activePokemon &&
    current.opponentState.activePokemon
  ) {
    const prevStatus = previous.opponentState.activePokemon.statusEffect;
    const currStatus = current.opponentState.activePokemon.statusEffect;

    if (prevStatus !== currStatus) {
      if (currStatus === StatusEffect.NONE && prevStatus !== StatusEffect.NONE) {
        // Status effect removed
        changes.push({
          type: 'status_change',
          description: `Opponent's active Pokemon is no longer ${prevStatus}.`,
          details: {
            previousStatus: prevStatus,
            currentStatus: currStatus,
            instanceId: current.opponentState.activePokemon.instanceId,
          },
        });
      } else if (currStatus !== StatusEffect.NONE) {
        // Status effect applied
        changes.push({
          type: 'status_change',
          description: `Opponent's active Pokemon is now ${currStatus}.`,
          details: {
            previousStatus: prevStatus,
            currentStatus: currStatus,
            instanceId: current.opponentState.activePokemon.instanceId,
          },
        });
      }
    }
  }

  // Check resource changes (hand, deck, discard, prize cards)
  const resourceChanges: string[] = [];

  if (previous.opponentState.handCount !== current.opponentState.handCount) {
    const diff = current.opponentState.handCount - previous.opponentState.handCount;
    resourceChanges.push(
      `hand ${diff > 0 ? 'gained' : 'lost'} ${Math.abs(diff)} card${Math.abs(diff) !== 1 ? 's' : ''}`
    );
  }

  if (previous.opponentState.deckCount !== current.opponentState.deckCount) {
    const diff = previous.opponentState.deckCount - current.opponentState.deckCount;
    if (diff > 0) {
      resourceChanges.push(`drew ${diff} card${diff !== 1 ? 's' : ''} from deck`);
    }
  }

  if (previous.opponentState.discardCount !== current.opponentState.discardCount) {
    const diff = current.opponentState.discardCount - previous.opponentState.discardCount;
    if (diff > 0) {
      resourceChanges.push(`discarded ${diff} card${diff !== 1 ? 's' : ''}`);
    }
  }

  if (
    previous.opponentState.prizeCardsRemaining !==
    current.opponentState.prizeCardsRemaining
  ) {
    const diff =
      previous.opponentState.prizeCardsRemaining -
      current.opponentState.prizeCardsRemaining;
    if (diff > 0) {
      resourceChanges.push(`took ${diff} prize card${diff !== 1 ? 's' : ''}`);
    }
  }

  if (resourceChanges.length > 0) {
    changes.push({
      type: 'resource_change',
      description: `Opponent ${resourceChanges.join(', ')}`,
      details: {
        handCount: {
          previous: previous.opponentState.handCount,
          current: current.opponentState.handCount,
        },
        deckCount: {
          previous: previous.opponentState.deckCount,
          current: current.opponentState.deckCount,
        },
        discardCount: {
          previous: previous.opponentState.discardCount,
          current: current.opponentState.discardCount,
        },
        prizeCardsRemaining: {
          previous: previous.opponentState.prizeCardsRemaining,
          current: current.opponentState.prizeCardsRemaining,
        },
      },
    });
  }

  // Check turn changes
  if (previous.currentPlayer !== current.currentPlayer) {
    const playerDescription =
      current.currentPlayer === PlayerIdentifier.PLAYER1
        ? 'Player 1'
        : current.currentPlayer === PlayerIdentifier.PLAYER2
        ? 'Player 2'
        : 'Unknown';

    changes.push({
      type: 'turn_change',
      description: `Turn switched to ${playerDescription}`,
      details: {
        previousPlayer: previous.currentPlayer,
        currentPlayer: current.currentPlayer,
        turnNumber: current.turnNumber,
      },
    });
  }

  // Check phase changes
  if (previous.phase !== current.phase) {
    changes.push({
      type: 'phase_change',
      description: `Phase changed to ${current.phase || 'N/A'}`,
      details: {
        previousPhase: previous.phase,
        currentPhase: current.phase,
        turnNumber: current.turnNumber,
      },
    });
  }

  // Check match state changes
  if (previous.state !== current.state) {
    changes.push({
      type: 'turn_change', // Use turn_change type for state changes too
      description: `Match state changed to ${current.state}`,
      details: {
        previousState: previous.state,
        currentState: current.state,
      },
    });
  }

  return changes;
}

