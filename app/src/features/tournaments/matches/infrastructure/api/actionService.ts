/**
 * OpenTCG Frontend - Action Service
 * Centralized action execution with validation and error handling
 */

import { PlayerActionType } from '../../domain/types/match.types';
import { executeAction } from './matchesApi';
import { ActionData } from '../../../../../shared/types/common.types';

export interface ActionExecutionResult {
  success: boolean;
  error?: string;
  data?: unknown;
}

/**
 * Validate action data before execution
 */
export function validateActionData(
  actionType: PlayerActionType,
  actionData: ActionData
): { valid: boolean; error?: string } {
  switch (actionType) {
    case PlayerActionType.ATTACH_ENERGY:
      // ATTACH_ENERGY requires energyCardId and target
      if (!actionData.energyCardId || typeof actionData.energyCardId !== 'string') {
        return { valid: false, error: 'energyCardId is required' };
      }
      if (actionData.target === undefined || actionData.target === null) {
        return { valid: false, error: 'target is required for ATTACH_ENERGY' };
      }
      break;

    case PlayerActionType.EVOLVE_POKEMON:
      // EVOLVE_POKEMON requires evolutionCardId and target
      if (!actionData.evolutionCardId || typeof actionData.evolutionCardId !== 'string') {
        return { valid: false, error: 'evolutionCardId is required' };
      }
      if (actionData.target === undefined || actionData.target === null) {
        return { valid: false, error: 'target is required for EVOLVE_POKEMON' };
      }
      break;

    case PlayerActionType.PLAY_POKEMON:
    case PlayerActionType.SET_ACTIVE_POKEMON:
      if (!actionData.cardId || typeof actionData.cardId !== 'string') {
        return { valid: false, error: 'cardId is required' };
      }
      // Check if target is required for these actions
      if (actionType === PlayerActionType.PLAY_POKEMON) {
        if (actionData.target === undefined || actionData.target === null) {
          return { valid: false, error: 'target is required for PLAY_POKEMON' };
        }
      }
      break;

    case PlayerActionType.PLAY_TRAINER:
      if (!actionData.cardId || typeof actionData.cardId !== 'string') {
        return { valid: false, error: 'cardId is required for PLAY_TRAINER' };
      }
      // targetPlayer and target are optional - only required if trainer card needs a target
      // If targetPlayer is provided, target should also be provided
      if (actionData.targetPlayer !== undefined && actionData.targetPlayer !== null) {
        if (actionData.target === undefined || actionData.target === null) {
          return { valid: false, error: 'target is required when targetPlayer is specified for PLAY_TRAINER' };
        }
        // Validate targetPlayer is a valid PlayerIdentifier
        if (actionData.targetPlayer !== 'PLAYER1' && actionData.targetPlayer !== 'PLAYER2') {
          return { valid: false, error: 'targetPlayer must be PLAYER1 or PLAYER2' };
        }
      }
      // Validate trainer-specific optional parameters if provided
      if (actionData.energyCardId !== undefined && typeof actionData.energyCardId !== 'string') {
        return { valid: false, error: 'energyCardId must be a string if provided' };
      }
      if (actionData.selectedCardIds !== undefined && !Array.isArray(actionData.selectedCardIds)) {
        return { valid: false, error: 'selectedCardIds must be an array if provided' };
      }
      if (actionData.pokemonInstanceId !== undefined && typeof actionData.pokemonInstanceId !== 'string') {
        return { valid: false, error: 'pokemonInstanceId must be a string if provided' };
      }
      if (actionData.prizeIndex !== undefined && typeof actionData.prizeIndex !== 'number') {
        return { valid: false, error: 'prizeIndex must be a number if provided' };
      }
      break;

    case PlayerActionType.RETREAT:
      if (actionData.target === undefined || actionData.target === null) {
        return { valid: false, error: 'target is required for this action' };
      }
      break;

    case PlayerActionType.DRAW_CARD:
    case PlayerActionType.DRAW_INITIAL_CARDS:
    case PlayerActionType.SET_PRIZE_CARDS:
    case PlayerActionType.APPROVE_MATCH:
    case PlayerActionType.END_TURN:
    case PlayerActionType.COMPLETE_INITIAL_SETUP:
    case PlayerActionType.CONFIRM_FIRST_PLAYER:
    case PlayerActionType.CONCEDE:
      // These actions should have empty actionData (or no validation needed)
      // DRAW_CARD, END_TURN, SET_PRIZE_CARDS, and CONFIRM_FIRST_PLAYER should have empty actionData
      break;

    case PlayerActionType.ATTACK:
    case PlayerActionType.USE_ABILITY:
      // Optional validation
      break;

    default:
      return { valid: false, error: `Unknown action type: ${actionType}` };
  }

  return { valid: true };
}

/**
 * Execute an action with retry logic and error handling
 */
export async function executeActionWithRetry(
  matchId: string,
  playerId: string,
  actionType: PlayerActionType,
  actionData: ActionData,
  maxRetries: number = 3
): Promise<ActionExecutionResult> {
  // Validate action data
  const validation = validateActionData(actionType, actionData);
  if (!validation.valid) {
    return {
      success: false,
      error: validation.error || 'Invalid action data',
    };
  }

  let lastError: Error | null = null;
  let retryCount = 0;

  while (retryCount < maxRetries) {
    try {
      const response = await executeAction(matchId, playerId, actionType, actionData);
      return {
        success: true,
        data: response,
      };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on validation errors
      if (lastError.message.includes('validation') || lastError.message.includes('invalid')) {
        return {
          success: false,
          error: lastError.message,
        };
      }

      retryCount++;
      if (retryCount < maxRetries) {
        // Exponential backoff
        const delay = Math.pow(2, retryCount) * 1000;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  return {
    success: false,
    error: lastError?.message || 'Failed to execute action after retries',
  };
}

