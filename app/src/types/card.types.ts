/**
 * OpenTCG Frontend - Card Entity Types
 */

import {
  CardType,
  PokemonType,
  Rarity,
  EvolutionStage,
  AbilityActivationType,
  UsageLimit,
  TrainerType,
  EnergyType,
} from './enums';

/**
 * Lightweight card representation for lists and grids
 */
export interface CardSummary {
  cardId: string;
  instanceId: string;
  name: string;
  cardNumber: string;
  setName: string;
  cardType: CardType;
  pokemonType?: PokemonType;
  rarity: Rarity;
  hp?: number;
  imageUrl: string;
  evolvesFrom?: string; // Card ID of the Pokemon this card evolves from
}

/**
 * Pokemon ability or power
 */
export interface Ability {
  name: string;
  text: string;
  activationType: AbilityActivationType;
  usageLimit: UsageLimit;
  effects?: AbilityEffect[];
}

/**
 * Structured ability effect (for advanced features)
 */
export interface AbilityEffect {
  type: string;
  value?: number | string;
  condition?: string;
}

/**
 * Pokemon attack
 */
export interface Attack {
  name: string;
  energyCost: EnergyType[];
  damage: string;
  text?: string;
  preconditions?: AttackPrecondition[];
  effects?: AttackEffect[];
}

/**
 * Attack precondition
 */
export interface AttackPrecondition {
  type: string;
  condition: string;
}

/**
 * Attack effect
 */
export interface AttackEffect {
  type: string;
  value?: number | string;
  target?: string;
}

/**
 * Card weakness
 */
export interface Weakness {
  type: PokemonType;
  modifier: string;
}

/**
 * Card resistance
 */
export interface Resistance {
  type: PokemonType;
  modifier: string;
}

/**
 * Complete card information for detail view
 */
export interface CardDetail extends CardSummary {
  // Pokemon-specific
  pokemonNumber?: string;
  stage?: EvolutionStage;
  evolvesFrom?: string;
  
  // Abilities & Attacks
  ability?: Ability;
  attacks?: Attack[];
  
  // Weaknesses & Resistances
  weakness?: Weakness;
  resistance?: Resistance;
  retreatCost?: number;
  
  // Metadata
  artist: string;
  description: string;
  
  // Trainer-specific
  trainerType?: TrainerType;
  
  // Energy-specific
  energyType?: EnergyType;
  providesEnergy?: EnergyType[];
  special?: boolean;
}

