/**
 * OpenTCG Frontend - Type Enums
 * All enum definitions for the trading card game domain
 */

/**
 * Type of card (Pokemon, Trainer, or Energy)
 */
export enum CardType {
  POKEMON = 'POKEMON',
  TRAINER = 'TRAINER',
  ENERGY = 'ENERGY',
}

/**
 * Pokemon elemental types
 */
export enum PokemonType {
  GRASS = 'GRASS',
  FIRE = 'FIRE',
  WATER = 'WATER',
  LIGHTNING = 'LIGHTNING',
  PSYCHIC = 'PSYCHIC',
  FIGHTING = 'FIGHTING',
  DARKNESS = 'DARKNESS',
  METAL = 'METAL',
  FAIRY = 'FAIRY',
  DRAGON = 'DRAGON',
  COLORLESS = 'COLORLESS',
}

/**
 * Card rarity levels
 */
export enum Rarity {
  COMMON = 'COMMON',
  UNCOMMON = 'UNCOMMON',
  RARE = 'RARE',
  RARE_HOLO = 'RARE_HOLO',
  RARE_ULTRA = 'RARE_ULTRA',
  RARE_SECRET = 'RARE_SECRET',
  PROMO = 'PROMO',
}

/**
 * Pokemon evolution stages
 */
export enum EvolutionStage {
  BASIC = 'BASIC',
  STAGE_1 = 'STAGE_1',
  STAGE_2 = 'STAGE_2',
  MEGA = 'MEGA',
  VMAX = 'VMAX',
  VSTAR = 'VSTAR',
}

/**
 * How an ability is activated
 */
export enum AbilityActivationType {
  PASSIVE = 'PASSIVE',
  TRIGGERED = 'TRIGGERED',
  ACTIVATED = 'ACTIVATED',
}

/**
 * Ability usage restrictions
 */
export enum UsageLimit {
  ONCE_PER_TURN = 'ONCE_PER_TURN',
  ONCE_PER_GAME = 'ONCE_PER_GAME',
  UNLIMITED = 'UNLIMITED',
}

/**
 * Types of Trainer cards
 */
export enum TrainerType {
  ITEM = 'ITEM',
  SUPPORTER = 'SUPPORTER',
  STADIUM = 'STADIUM',
  TOOL = 'TOOL',
}

/**
 * Energy card types (matches PokemonType but separate enum for clarity)
 */
export enum EnergyType {
  GRASS = 'GRASS',
  FIRE = 'FIRE',
  WATER = 'WATER',
  LIGHTNING = 'LIGHTNING',
  PSYCHIC = 'PSYCHIC',
  FIGHTING = 'FIGHTING',
  DARKNESS = 'DARKNESS',
  METAL = 'METAL',
  FAIRY = 'FAIRY',
  DRAGON = 'DRAGON',
  COLORLESS = 'COLORLESS',
}

