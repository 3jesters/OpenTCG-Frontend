/**
 * OpenTCG Frontend - Action Service
 * Centralized action execution with validation and error handling
 */

import { PlayerActionType } from '../../domain/types/match.types';
import { executeAction } from './matchesApi';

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
  actionData: Record<string, unknown>
): { valid: boolean; error?: string } {
  switch (actionType) {
    case PlayerActionType.PLAY_POKEMON:
    case PlayerActionType.SET_ACTIVE_POKEMON:
    case PlayerActionType.ATTACH_ENERGY:
    case PlayerActionType.PLAY_TRAINER:
    case PlayerActionType.EVOLVE_POKEMON:
      if (!actionData.cardId || typeof actionData.cardId !== 'string') {
        return { valid: false, error: 'cardId is required' };
      }
      // Check if target is required for these actions
      if (
        actionType === PlayerActionType.PLAY_POKEMON ||
        actionType === PlayerActionType.EVOLVE_POKEMON ||
        actionType === PlayerActionType.ATTACH_ENERGY
      ) {
        if (actionData.target === undefined || actionData.target === null) {
          return { valid: false, error: 'target is required for this action' };
        }
      }
      break;

    case PlayerActionType.RETREAT:
      if (actionData.target === undefined || actionData.target === null) {
        return { valid: false, error: 'target is required for this action' };
      }
      break;

    case PlayerActionType.DRAW_CARD:
    case PlayerActionType.DRAW_INITIAL_CARDS:
    case PlayerActionType.APPROVE_MATCH:
    case PlayerActionType.END_TURN:
    case PlayerActionType.COMPLETE_INITIAL_SETUP:
    case PlayerActionType.CONCEDE:
      // No validation needed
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
  actionData: Record<string, unknown>,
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

