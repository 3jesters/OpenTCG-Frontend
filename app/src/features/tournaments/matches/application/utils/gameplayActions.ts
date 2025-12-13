/**
 * OpenTCG Frontend - Gameplay Actions Utilities
 * Helper functions for building action data structures according to API guide
 */

import { PlayerActionType, PokemonPosition } from '../../domain/types/match.types';
import { ActionData } from '../../../../../shared/types/common.types';

/**
 * Action data for DRAW_CARD action
 * Draw one card from the top of your deck
 */
export type DrawCardActionData = Record<string, never>;

/**
 * Action data for ATTACH_ENERGY action
 * Attach an energy card from your hand to a Pokemon
 */
export interface AttachEnergyActionData extends ActionData {
  energyCardId: string;
  target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4';
}

/**
 * Action data for EVOLVE_POKEMON action
 * Evolve a Pokemon using an evolution card from your hand
 */
export interface EvolvePokemonActionData extends ActionData {
  evolutionCardId: string;
  target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4';
}

/**
 * Action data for END_TURN action
 * End your current turn and pass control to your opponent
 */
export type EndTurnActionData = Record<string, never>;

/**
 * Build action data for DRAW_CARD action
 */
export function buildDrawCardAction(): DrawCardActionData {
  return {};
}

/**
 * Build action data for ATTACH_ENERGY action
 * @param energyCardId - The card ID of the energy card from hand
 * @param target - Target position: 'ACTIVE' or 'BENCH_0' through 'BENCH_4'
 */
export function buildAttachEnergyAction(
  energyCardId: string,
  target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4'
): AttachEnergyActionData {
  if (!energyCardId) {
    throw new Error('energyCardId is required for ATTACH_ENERGY action');
  }
  if (!target) {
    throw new Error('target is required for ATTACH_ENERGY action');
  }

  return {
    energyCardId,
    target,
  };
}

/**
 * Build action data for EVOLVE_POKEMON action
 * @param evolutionCardId - The card ID of the evolution card from hand
 * @param target - Target position: 'ACTIVE' or 'BENCH_0' through 'BENCH_4'
 */
export function buildEvolvePokemonAction(
  evolutionCardId: string,
  target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4'
): EvolvePokemonActionData {
  if (!evolutionCardId) {
    throw new Error('evolutionCardId is required for EVOLVE_POKEMON action');
  }
  if (!target) {
    throw new Error('target is required for EVOLVE_POKEMON action');
  }

  return {
    evolutionCardId,
    target,
  };
}

/**
 * Build action data for END_TURN action
 */
export function buildEndTurnAction(): EndTurnActionData {
  return {};
}

/**
 * Action data for SET_ACTIVE_POKEMON action
 * Set a Pokemon from bench as active Pokemon (after knockout)
 */
export interface SetActivePokemonActionData extends ActionData {
  cardId: string;
}

/**
 * Build action data for SET_ACTIVE_POKEMON action
 * @param cardId - The card ID of the Pokemon to select from bench
 */
export function buildSetActivePokemonAction(cardId: string): SetActivePokemonActionData {
  if (!cardId) {
    throw new Error('cardId is required for SET_ACTIVE_POKEMON action');
  }

  return {
    cardId,
  };
}

/**
 * Validate action data before submission
 */
export function validateGameplayAction(
  actionType: PlayerActionType,
  actionData: ActionData
): { valid: boolean; error?: string } {
  switch (actionType) {
    case PlayerActionType.DRAW_CARD:
      // Should be empty object
      if (Object.keys(actionData).length > 0) {
        return { valid: false, error: 'DRAW_CARD action should have empty actionData' };
      }
      return { valid: true };

    case PlayerActionType.ATTACH_ENERGY:
      if (!actionData.energyCardId || typeof actionData.energyCardId !== 'string') {
        return { valid: false, error: 'energyCardId is required for ATTACH_ENERGY' };
      }
      if (!actionData.target) {
        return { valid: false, error: 'target is required for ATTACH_ENERGY' };
      }
      // Validate target format
      const validTargets = ['ACTIVE', 'BENCH_0', 'BENCH_1', 'BENCH_2', 'BENCH_3', 'BENCH_4'];
      if (!validTargets.includes(String(actionData.target))) {
        return { valid: false, error: 'Invalid target for ATTACH_ENERGY' };
      }
      return { valid: true };

    case PlayerActionType.EVOLVE_POKEMON:
      if (!actionData.evolutionCardId || typeof actionData.evolutionCardId !== 'string') {
        return { valid: false, error: 'evolutionCardId is required for EVOLVE_POKEMON' };
      }
      if (!actionData.target) {
        return { valid: false, error: 'target is required for EVOLVE_POKEMON' };
      }
      // Validate target format
      const validEvolveTargets = ['ACTIVE', 'BENCH_0', 'BENCH_1', 'BENCH_2', 'BENCH_3', 'BENCH_4'];
      if (!validEvolveTargets.includes(String(actionData.target))) {
        return { valid: false, error: 'Invalid target for EVOLVE_POKEMON' };
      }
      return { valid: true };

    case PlayerActionType.END_TURN:
      // Should be empty object
      if (Object.keys(actionData).length > 0) {
        return { valid: false, error: 'END_TURN action should have empty actionData' };
      }
      return { valid: true };

    case PlayerActionType.SET_ACTIVE_POKEMON:
      if (!actionData.cardId || typeof actionData.cardId !== 'string') {
        return { valid: false, error: 'cardId is required for SET_ACTIVE_POKEMON' };
      }
      return { valid: true };

    default:
      return { valid: true }; // Other actions validated elsewhere
  }
}

