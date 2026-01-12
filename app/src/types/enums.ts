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
 * Note: Original 151 Pokemon (Gen 1) only had 7 basic types
 */
export enum PokemonType {
  // Basic types from original 151 Pokemon
  GRASS = 'GRASS',
  FIRE = 'FIRE',
  WATER = 'WATER',
  LIGHTNING = 'LIGHTNING',
  PSYCHIC = 'PSYCHIC',
  FIGHTING = 'FIGHTING',
  COLORLESS = 'COLORLESS',
  
  // Later generation types (not in original 151)
  DARKNESS = 'DARKNESS',
  METAL = 'METAL',
  FAIRY = 'FAIRY',
  DRAGON = 'DRAGON',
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
 * Game event types that trigger abilities
 */
export enum GameEventType {
  WHEN_PLAYED = 'WHEN_PLAYED',
  WHEN_DAMAGED = 'WHEN_DAMAGED',
  WHEN_ATTACKING = 'WHEN_ATTACKING',
  WHEN_DEFENDING = 'WHEN_DEFENDING',
  BETWEEN_TURNS = 'BETWEEN_TURNS',
  WHEN_KNOCKED_OUT = 'WHEN_KNOCKED_OUT',
  START_OF_TURN = 'START_OF_TURN',
  END_OF_TURN = 'END_OF_TURN',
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
 * Note: Original 151 Pokemon (Gen 1) only had 7 basic energy types
 */
export enum EnergyType {
  // Basic energy types from original 151 Pokemon
  GRASS = 'GRASS',
  FIRE = 'FIRE',
  WATER = 'WATER',
  LIGHTNING = 'LIGHTNING',
  PSYCHIC = 'PSYCHIC',
  FIGHTING = 'FIGHTING',
  COLORLESS = 'COLORLESS',
  
  // Later generation energy types (not in original 151)
  DARKNESS = 'DARKNESS',
  METAL = 'METAL',
  FAIRY = 'FAIRY',
  DRAGON = 'DRAGON',
}

/**
 * Trainer effect source - where cards come from for selection/retrieval
 */
export enum TrainerSource {
  HAND = 'HAND',
  DISCARD = 'DISCARD',
  OPPONENT_DISCARD = 'OPPONENT_DISCARD',
  DECK = 'DECK',
  OPPONENT_DECK = 'OPPONENT_DECK',
}

/**
 * Ability effect types
 */
export enum AbilityEffectType {
  ENERGY_ACCELERATION = 'ENERGY_ACCELERATION',
  HEAL = 'HEAL',
  MOVE_DAMAGE_COUNTER = 'MOVE_DAMAGE_COUNTER',
  DRAW_CARDS = 'DRAW_CARDS',
  SEARCH_DECK = 'SEARCH_DECK',
  RETRIEVE_FROM_DISCARD = 'RETRIEVE_FROM_DISCARD',
  ATTACH_FROM_DISCARD = 'ATTACH_FROM_DISCARD',
  DISCARD_FROM_HAND = 'DISCARD_FROM_HAND',
  SWITCH_POKEMON = 'SWITCH_POKEMON',
  STATUS_CONDITION = 'STATUS_CONDITION',
  BOOST_ATTACK = 'BOOST_ATTACK',
  BOOST_HP = 'BOOST_HP',
  PREVENT_DAMAGE = 'PREVENT_DAMAGE',
  REDUCE_DAMAGE = 'REDUCE_DAMAGE',
}

/**
 * Ability target types (for ability effects)
 */
export enum AbilityTarget {
  SELF = 'SELF',
  ALL_YOURS = 'ALL_YOURS',
  ACTIVE = 'ACTIVE',
  BENCHED_YOURS = 'BENCHED_YOURS',
  DEFENDING = 'DEFENDING',
  OPPONENT_ACTIVE = 'OPPONENT_ACTIVE',
  OPPONENT_BENCH = 'OPPONENT_BENCH',
}

/**
 * Ability effect source - where cards come from for ability effects
 */
export enum AbilitySource {
  HAND = 'HAND',
  DISCARD = 'DISCARD',
  DECK = 'DECK',
  SELF = 'SELF',
}

/**
 * Card selector type for ability effects
 */
export enum AbilitySelector {
  CHOICE = 'CHOICE',
  RANDOM = 'RANDOM',
}

