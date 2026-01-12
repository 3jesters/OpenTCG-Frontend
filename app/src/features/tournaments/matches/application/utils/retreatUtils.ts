/**
 * OpenTCG Frontend - Retreat Utilities
 * Utility functions for retreat-related operations, including retreat cost checking
 */

import { CardDetail } from '../../../../../types/card.types';
import { StatusEffect } from '../../domain/types/match.types';

/**
 * Check if a Pokemon can retreat
 * @param pokemon - The Pokemon card
 * @param statusEffect - Current status effect on the Pokemon
 * @returns true if the Pokemon can retreat
 */
export function canRetreat(pokemon: CardDetail | null, statusEffect: StatusEffect): boolean {
  if (!pokemon) {
    return false;
  }

  // Check if paralyzed
  if (statusEffect === StatusEffect.PARALYZED) {
    return false;
  }

  // Future: Check for CANNOT_RETREAT card rule when card rules are implemented
  // if (pokemon.cardRules?.some(rule => rule.ruleType === 'CANNOT_RETREAT')) {
  //   return false;
  // }

  return true;
}

/**
 * Get retreat cost for a Pokemon
 * @param pokemon - The Pokemon card
 * @returns The retreat cost (number of energy cards required), or 0 if free retreat
 */
export function getRetreatCost(pokemon: CardDetail | null): number {
  if (!pokemon) {
    return 0;
  }

  // Future: Check for FREE_RETREAT card rule when card rules are implemented
  // if (pokemon.cardRules?.some(rule => rule.ruleType === 'FREE_RETREAT')) {
  //   return 0;
  // }

  // Return retreat cost (defaults to 0 if undefined)
  return pokemon.retreatCost || 0;
}

/**
 * Check if a Pokemon has enough energy to retreat
 * @param retreatCost - The retreat cost
 * @param attachedEnergy - Array of energy card IDs attached to the Pokemon
 * @returns true if the Pokemon has enough energy to retreat
 */
export function hasEnoughEnergyForRetreat(retreatCost: number, attachedEnergy: string[]): boolean {
  if (retreatCost === 0) {
    return true; // Free retreat
  }

  return attachedEnergy.length >= retreatCost;
}

