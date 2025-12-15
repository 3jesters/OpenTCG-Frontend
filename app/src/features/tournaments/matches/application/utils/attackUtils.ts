/**
 * OpenTCG Frontend - Attack Utilities
 * Utility functions for attack-related operations, including energy selection detection
 */

import { Attack } from '../../../../../types/card.types';
import { EnergyType } from '../../../../../types/enums';

/**
 * Energy requirement for an attack
 */
export interface EnergyRequirement {
  amount: number | 'all';
  energyType?: EnergyType;
  target: 'self' | 'defending';
}

/**
 * Check if an attack requires energy selection (discard cost)
 * Energy selection is required when attack has DISCARD_ENERGY effect with target: "SELF"
 */
export function requiresEnergySelection(attack: Attack): boolean {
  if (!attack.effects || attack.effects.length === 0) {
    return false;
  }

  return attack.effects.some(
    (effect) =>
      (effect.effectType === 'DISCARD_ENERGY' || effect.type === 'DISCARD_ENERGY') &&
      effect.target === 'SELF'
  );
}

/**
 * Get energy requirement from attack effects
 * Returns null if no energy selection is required
 */
export function getEnergyRequirement(attack: Attack): EnergyRequirement | null {
  if (!attack.effects || attack.effects.length === 0) {
    return null;
  }

  const discardEffect = attack.effects.find(
    (effect) =>
      (effect.effectType === 'DISCARD_ENERGY' || effect.type === 'DISCARD_ENERGY') &&
      effect.target === 'SELF'
  );

  if (!discardEffect) {
    return null;
  }

  return {
    amount: discardEffect.amount || (discardEffect.value as number) || 1,
    energyType: discardEffect.energyType,
    target: 'self',
  };
}

/**
 * Check if a Pokemon can use an attack based on energy requirements
 * @param attack - The attack to check
 * @param attachedEnergy - Array of energy card IDs attached to the Pokemon
 * @param getEnergyType - Function to get energy type from card ID
 */
export function canUseAttack(
  attack: Attack,
  attachedEnergy: string[],
  getEnergyType: (cardId: string) => EnergyType | undefined
): boolean {
  const requirement = getEnergyRequirement(attack);

  if (!requirement) {
    return true; // No energy requirement
  }

  // Check if required energy is available
  if (requirement.energyType) {
    const matchingEnergy = attachedEnergy.filter(
      (energyId) => getEnergyType(energyId) === requirement.energyType
    );

    if (requirement.amount === 'all') {
      return matchingEnergy.length > 0;
    } else {
      return matchingEnergy.length >= requirement.amount;
    }
  } else {
    // Any energy type
    if (requirement.amount === 'all') {
      return attachedEnergy.length > 0;
    } else {
      return attachedEnergy.length >= requirement.amount;
    }
  }
}

