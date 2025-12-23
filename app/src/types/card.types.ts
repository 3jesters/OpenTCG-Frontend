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
  GameEventType,
  TrainerType,
  EnergyType,
  TrainerSource,
  AbilityEffectType,
  AbilityTarget,
  AbilitySource,
  AbilitySelector,
} from './enums';

/**
 * Card ID type alias
 * Represents a unique card identifier (template ID)
 * Example: "pokemon-base-set-v1.0-alakazam-1"
 */
export type CardId = string;

/**
 * Lightweight card representation for lists and grids
 */
export interface CardSummary {
  cardId: CardId;
  instanceId: string;
  name: string;
  cardNumber: string;
  setName: string;
  cardType: CardType;
  pokemonType?: PokemonType;
  rarity: Rarity;
  hp?: number;
  imageUrl: string;
  evolvesFrom?: CardId; // Card ID of the Pokemon this card evolves from
}

/**
 * Pokemon ability or power
 */
export interface Ability {
  name: string;
  text: string;
  activationType: AbilityActivationType;
  triggerEvent?: GameEventType; // Only present for TRIGGERED abilities
  usageLimit?: UsageLimit; // Only present for ACTIVATED abilities
  effects?: AbilityEffect[];
}

/**
 * Structured ability effect (matches server-side structure)
 */
export interface AbilityEffect {
  effectType: AbilityEffectType;
  target: AbilityTarget;
  source?: AbilitySource; // Source for card retrieval/movement effects (HAND, DISCARD, DECK, SELF)
  sourcePokemonTarget?: AbilityTarget; // When source is SELF, specifies which Pokemon(s) can be selected as source
  sourcePokemonType?: PokemonType; // Filter for source Pokemon types
  count?: number | 'all'; // Number of cards to select/affect
  amount?: number; // Amount for effects like HEAL, damage reduction, etc.
  energyType?: EnergyType; // Filter for energy card types
  cardType?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
  pokemonType?: PokemonType; // Filter for Pokemon types
  targetPokemonType?: PokemonType; // Filter for target Pokemon types
  statusCondition?: string; // Status condition to apply (for STATUS_CONDITION effect)
  modifier?: number; // Modifier value (for BOOST_ATTACK, BOOST_HP, etc.)
  affectedTypes?: PokemonType[]; // Types affected by boost effects
  duration?: string; // Duration for effects like PREVENT_DAMAGE (e.g., "TURN")
  selector?: AbilitySelector; // How cards are selected (CHOICE or RANDOM)
  destination?: 'HAND' | 'BENCH' | 'DISCARD'; // Destination for SEARCH_DECK effect
  with?: AbilityTarget; // Target for SWITCH_POKEMON effect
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
  effectType: string; // e.g., 'DISCARD_ENERGY'
  target?: string; // e.g., 'SELF', 'DEFENDING'
  amount?: number | 'all'; // Number of energy to discard, or 'all'
  energyType?: EnergyType; // Specific energy type required (if any)
  value?: number | string; // Legacy field for backward compatibility
  type?: string; // Legacy field for backward compatibility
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
 * Trainer effect types
 */
export enum TrainerEffectType {
  DRAW_CARDS = 'DRAW_CARDS',
  SEARCH_DECK = 'SEARCH_DECK',
  SHUFFLE_DECK = 'SHUFFLE_DECK',
  LOOK_AT_DECK = 'LOOK_AT_DECK',
  DISCARD_HAND = 'DISCARD_HAND',
  OPPONENT_SHUFFLES_HAND = 'OPPONENT_SHUFFLES_HAND',
  OPPONENT_DRAWS = 'OPPONENT_DRAWS',
  RETRIEVE_FROM_DISCARD = 'RETRIEVE_FROM_DISCARD',
  RETRIEVE_ENERGY = 'RETRIEVE_ENERGY',
  EVOLVE_POKEMON = 'EVOLVE_POKEMON',
  DEVOLVE_POKEMON = 'DEVOLVE_POKEMON',
  RETURN_TO_HAND = 'RETURN_TO_HAND',
  RETURN_TO_DECK = 'RETURN_TO_DECK',
  PUT_INTO_PLAY = 'PUT_INTO_PLAY',
  SWITCH_ACTIVE = 'SWITCH_ACTIVE',
  FORCE_SWITCH = 'FORCE_SWITCH',
  DISCARD_ENERGY = 'DISCARD_ENERGY',
  REMOVE_ENERGY = 'REMOVE_ENERGY',
  HEAL = 'HEAL',
  CURE_STATUS = 'CURE_STATUS',
  ATTACH_TO_POKEMON = 'ATTACH_TO_POKEMON',
  REDUCE_DAMAGE = 'REDUCE_DAMAGE',
  INCREASE_DAMAGE = 'INCREASE_DAMAGE',
  TRADE_CARDS = 'TRADE_CARDS',
}

/**
 * Trainer target types
 */
export enum TrainerTarget {
  SELF = 'SELF',
  ALL_YOURS = 'ALL_YOURS',
  ACTIVE_YOURS = 'ACTIVE_YOURS',
  BENCHED_YOURS = 'BENCHED_YOURS',
  BENCHED_OPPONENTS = 'BENCHED_OPPONENTS',
  ALL_OPPONENTS = 'ALL_OPPONENTS',
}

/**
 * Trainer effect interface (matches server-side structure)
 */
export interface TrainerEffect {
  effectType: TrainerEffectType;
  target: TrainerTarget;
  value?: number;
  cardType?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
  condition?: string; // Optional condition text (e.g., "if heads", "if tails")
  description: string;
  source?: TrainerSource; // Optional source for card retrieval/movement effects
}

/**
 * Complete card information for detail view
 */
export interface CardDetail extends CardSummary {
  // Pokemon-specific
  pokemonNumber?: string;
  stage?: EvolutionStage;
  evolvesFrom?: CardId;
  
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
  trainerEffects?: TrainerEffect[]; // Server provides this
  
  // Energy-specific
  energyType?: EnergyType;
  providesEnergy?: EnergyType[];
  special?: boolean;
}

