/**
 * OpenTCG Frontend - Card Editor Domain Types
 * TypeScript types for card editor API requests and responses
 */

import { EnergyType, PokemonType, EvolutionStage, AbilityActivationType } from '../../../../types/enums';

/**
 * Attack effect for card editor
 */
export interface AttackEffect {
  effectType: string; // e.g., 'DISCARD_ENERGY', 'STATUS_CONDITION', etc.
  target?: string; // e.g., 'SELF', 'DEFENDING'
  amount?: number | 'all';
  energyType?: EnergyType;
  statusCondition?: string; // For STATUS_CONDITION effects
  [key: string]: unknown; // Allow additional properties
}

/**
 * Attack structure for card editor
 */
export interface EditorAttack {
  name: string;
  energyCost: string[]; // Array of energy types (enum values as strings)
  damage: string; // e.g., "30", "30+", "20×"
  text: string;
  effects?: AttackEffect[];
  energyBonusCap?: number; // Optional: Max extra energy for "+" damage attacks
}

/**
 * Ability structure for card editor
 */
export interface EditorAbility {
  name: string;
  text: string;
  activationType: string; // "PASSIVE" | "TRIGGERED" | "ACTIVATED"
  effects?: Array<{
    effectType: string;
    target?: string; // For single-target effects
    sourceTarget?: string; // For MOVE_DAMAGE_COUNTER: source Pokémon
    destinationTarget?: string; // For MOVE_DAMAGE_COUNTER: destination Pokémon
    source?: string;
    amount?: number;
    count?: number | 'all';
    statusCondition?: string;
    energyType?: string;
    cardType?: string;
    pokemonType?: string;
    preventKnockout?: boolean; // For MOVE_DAMAGE_COUNTER: prevent KO'ing source
    [key: string]: unknown;
  }>; // Optional: Structured effects
}

/**
 * Weakness structure for card editor
 */
export interface EditorWeakness {
  type: string; // Pokemon type (enum)
  modifier: string; // e.g., "×2", "+20"
}

/**
 * Resistance structure for card editor
 */
export interface EditorResistance {
  type: string; // Pokemon type (enum)
  modifier: string; // e.g., "-20", "-30"
}

/**
 * Evolution structure for card editor
 */
export interface EditorEvolution {
  name: string;
  pokemonNumber: string;
}

/**
 * Create card request DTO (matches server-side CreateCardRequestDto)
 */
export interface CreateCardRequest {
  // Required fields
  pokemonName: string;
  pokemonNumber: string;
  hp: number;
  stage: string; // Evolution stage enum value
  pokemonType: string; // Pokemon type enum value
  createdBy: string;

  // Optional fields
  attacks?: EditorAttack[];
  ability?: EditorAbility;
  weakness?: EditorWeakness;
  resistance?: EditorResistance;
  retreatCost?: number;
  evolvesFrom?: EditorEvolution;
}

/**
 * Card editor response DTO (matches server-side CardEditorResponseDto)
 */
export interface CardEditorResponse {
  instanceId: string;
  cardId: string;
  name: string;
  pokemonNumber: string;
  cardNumber: string;
  setName: string;
  cardType: string;
  pokemonType: string;
  rarity: string;
  hp: number;
  stage: string;
  evolvesFrom?: string;
  attacks?: EditorAttack[];
  ability?: EditorAbility;
  weakness?: EditorWeakness;
  resistance?: EditorResistance;
  retreatCost?: number;
  artist: string;
  description: string;
  imageUrl: string;
  createdBy: string;
  createdAt: string;
  isEditorCreated: boolean;
}

/**
 * Valid Pokemon option for selection
 */
export interface ValidPokemon {
  name: string;
  pokemonNumber: string;
}

/**
 * Card strength calculation response
 */
export interface CardStrengthResponse {
  totalStrength: number;
  balanceCategory: 'very_weak' | 'weak' | 'balanced' | 'strong' | 'too_strong';
  breakdown: {
    hpStrength: number;
    attackStrength: number;
    abilityStrength: number;
  };
  penalties: {
    sustainability: number;
    evolutionDependency: number;
    prizeLiability: number;
    evolution: number;
  };
  bonuses: {
    retreatCost: number;
    basicPokemon: number;
  };
}

