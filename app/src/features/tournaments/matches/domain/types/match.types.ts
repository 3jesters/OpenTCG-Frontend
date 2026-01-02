/**
 * OpenTCG Frontend - Match Domain Types
 * TypeScript types and interfaces for match domain
 */

import { ActionData } from '../../../../../shared/types/common.types';
import { CardId } from '../../../../../types/card.types';

/**
 * Player type enum
 */
export type PlayerType = 'HUMAN' | 'AI';

/**
 * Match state enum
 */
export enum MatchState {
  CREATED = 'CREATED',
  WAITING_FOR_PLAYERS = 'WAITING_FOR_PLAYERS',
  DECK_VALIDATION = 'DECK_VALIDATION',
  MATCH_APPROVAL = 'MATCH_APPROVAL', // Both players must approve before starting
  PRE_GAME_SETUP = 'PRE_GAME_SETUP',
  DRAWING_CARDS = 'DRAWING_CARDS',
  SET_PRIZE_CARDS = 'SET_PRIZE_CARDS',
  SELECT_ACTIVE_POKEMON = 'SELECT_ACTIVE_POKEMON',
  SELECT_BENCH_POKEMON = 'SELECT_BENCH_POKEMON',
  FIRST_PLAYER_SELECTION = 'FIRST_PLAYER_SELECTION', // Both players confirm first player after coin toss
  INITIAL_SETUP = 'INITIAL_SETUP', // Legacy state, kept for backward compatibility
  PLAYER_TURN = 'PLAYER_TURN',
  BETWEEN_TURNS = 'BETWEEN_TURNS',
  MATCH_ENDED = 'MATCH_ENDED',
  CANCELLED = 'CANCELLED',
}

/**
 * Player identifier enum
 */
export enum PlayerIdentifier {
  PLAYER1 = 'PLAYER1',
  PLAYER2 = 'PLAYER2',
}

/**
 * Match result enum
 */
export enum MatchResult {
  PLAYER1_WIN = 'PLAYER1_WIN',
  PLAYER2_WIN = 'PLAYER2_WIN',
  DRAW = 'DRAW',
  CANCELLED = 'CANCELLED',
}

/**
 * Win condition enum
 */
export enum WinCondition {
  PRIZE_CARDS = 'PRIZE_CARDS',
  NO_POKEMON = 'NO_POKEMON',
  DECK_OUT = 'DECK_OUT',
  CONCEDE = 'CONCEDE',
}

/**
 * AI Player response from API
 */
export interface AiPlayerResponseDto {
  id: string;
  name: string;
  version: string;
  description?: string;
}

/**
 * Match response from API (complete match data)
 */
export interface MatchResponse {
  id: string;
  tournamentId: string;
  player1Id: string | null;
  player2Id: string | null;
  player1DeckId: string | null;
  player2DeckId: string | null;
  player1Type: PlayerType | null;
  player2Type: PlayerType | null;
  state: MatchState;
  currentPlayer: PlayerIdentifier | null;
  firstPlayer: PlayerIdentifier | null;
  createdAt: string;
  updatedAt: string;
  startedAt: string | null;
  endedAt: string | null;
  winnerId: string | null;
  result: MatchResult | null;
  winCondition: WinCondition | null;
  cancellationReason: string | null;
}

/**
 * Match list response from API
 */
export interface GetMatchesResponse {
  matches: MatchResponse[];
  count: number;
}

/**
 * Create match request
 */
export interface CreateMatchRequest {
  tournamentId: string;
  player1Id?: string;
  player1DeckId?: string;
  vsAi?: boolean;
  aiPlayerId?: string;
  aiDeckId?: string;
}

/**
 * Join match request
 */
export interface JoinMatchRequest {
  playerId: string;
  deckId: string;
}

/**
 * Match detail response from API
 */
export type GetMatchResponse = MatchResponse;

/**
 * Turn phase enum
 */
export enum TurnPhase {
  DRAW = 'DRAW',
  SETUP = 'SETUP',
  ATTACK = 'ATTACK',
  END = 'END',
  SELECT_ACTIVE_POKEMON = 'SELECT_ACTIVE_POKEMON',
}

/**
 * Player action type enum
 */
export enum PlayerActionType {
  DRAW_CARD = 'DRAW_CARD', // Draw 1 card during gameplay turns
  DRAW_INITIAL_CARDS = 'DRAW_INITIAL_CARDS', // Draw initial 7 cards during DRAWING_CARDS state
  SET_PRIZE_CARDS = 'SET_PRIZE_CARDS', // Set prize cards from deck during SET_PRIZE_CARDS state
  APPROVE_MATCH = 'APPROVE_MATCH', // Approve match before starting (both players must approve)
  PLAY_POKEMON = 'PLAY_POKEMON',
  SET_ACTIVE_POKEMON = 'SET_ACTIVE_POKEMON',
  ATTACH_ENERGY = 'ATTACH_ENERGY',
  PLAY_TRAINER = 'PLAY_TRAINER',
  EVOLVE_POKEMON = 'EVOLVE_POKEMON',
  RETREAT = 'RETREAT',
  ATTACK = 'ATTACK',
  USE_ABILITY = 'USE_ABILITY',
  SELECT_PRIZE = 'SELECT_PRIZE', // Show prize selection modal
  DRAW_PRIZE = 'DRAW_PRIZE', // Draw a prize card when opponent's Pokemon is knocked out
  END_TURN = 'END_TURN',
  COMPLETE_INITIAL_SETUP = 'COMPLETE_INITIAL_SETUP', // Complete initial setup phase
  CONFIRM_FIRST_PLAYER = 'CONFIRM_FIRST_PLAYER', // Confirm first player selection after coin toss
  GENERATE_COIN_FLIP = 'GENERATE_COIN_FLIP', // Generate coin flip for attacks and status checks
  CONCEDE = 'CONCEDE',
}

/**
 * Pokemon position enum
 */
export enum PokemonPosition {
  ACTIVE = 'ACTIVE',
  BENCH_0 = 'BENCH_0',
  BENCH_1 = 'BENCH_1',
  BENCH_2 = 'BENCH_2',
  BENCH_3 = 'BENCH_3',
  BENCH_4 = 'BENCH_4',
}

/**
 * Status effect enum
 */
export enum StatusEffect {
  NONE = 'NONE',
  ASLEEP = 'ASLEEP',
  PARALYZED = 'PARALYZED',
  CONFUSED = 'CONFUSED',
  POISONED = 'POISONED',
  BURNED = 'BURNED',
}

/**
 * Pokemon in play object
 */
export interface PokemonInPlay {
  instanceId: string;
  cardId: CardId;
  position: PokemonPosition;
  currentHp: number;
  maxHp: number;
  attachedEnergy: CardId[];
  statusEffect: StatusEffect;
  damageCounters: number;
  poisonDamageAmount?: number; // Optional: 10 or 20, only present when POISONED
}

/**
 * Player state object (full state visible to player)
 */
export interface PlayerState {
  hand: CardId[]; // Card IDs in hand
  handCount: number;
  deckCount: number;
  discardCount: number;
  discardPile: CardId[]; // Card IDs in discard pile
  activePokemon: PokemonInPlay | null;
  bench: PokemonInPlay[]; // Max 5
  prizeCardsRemaining: number; // 0-6
  attachedEnergy: CardId[]; // Energy attached to active
}

/**
 * Opponent state object (limited state visible to opponent)
 */
export interface OpponentState {
  handCount: number; // Number of cards (not actual cards)
  deckCount: number;
  discardCount: number;
  discardPile: CardId[]; // Card IDs in discard pile
  activePokemon: PokemonInPlay | null;
  bench: PokemonInPlay[]; // Visible Pokemon
  benchCount: number;
  prizeCardsRemaining: number;
  attachedEnergy: CardId[]; // Visible energy
  revealedHand?: CardId[]; // Optional: Opponent's hand revealed during INITIAL_SETUP (reshuffle phase)
}

/**
 * Action summary object
 */
export interface ActionSummary {
  actionId: string;
  playerId: PlayerIdentifier;
  actionType: PlayerActionType;
  timestamp: string; // ISO 8601 date string
  actionData: ActionData;
}

/**
 * Coin flip result
 */
export interface CoinFlipResult {
  flipIndex: number;
  result: 'heads' | 'tails';
  seed: number;
}

/**
 * Coin flip configuration
 */
export interface CoinFlipConfiguration {
  countType: 'FIXED' | 'UNTIL_TAILS' | 'VARIABLE';
  fixedCount?: number;
  variableSource?: string;
  energyType?: string;
  damageCalculationType: 'BASE_DAMAGE' | 'MULTIPLY_BY_HEADS' | 'CONDITIONAL_BONUS' | 'CONDITIONAL_SELF_DAMAGE';
  baseDamage: number;
  damagePerHead?: number;
  conditionalBonus?: number;
  selfDamageOnTails?: number;
}

/**
 * Coin flip state
 */
export interface CoinFlipState {
  status: 'READY_TO_FLIP' | 'FLIP_RESULT' | 'COMPLETED';
  context: 'ATTACK' | 'STATUS_CHECK' | 'ABILITY' | 'TRAINER';
  configuration: CoinFlipConfiguration;
  results: CoinFlipResult[];
  attackIndex?: number;
  pokemonInstanceId?: string;
  statusEffect?: string;
  actionId?: string;
  player1HasApproved?: boolean;  // Whether player1 has approved the coin flip
  player2HasApproved?: boolean;  // Whether player2 has approved the coin flip
}

/**
 * Match state response from API (player's perspective)
 */
export interface MatchStateResponse {
  matchId: string;
  state: MatchState;
  currentPlayer: PlayerIdentifier | null;
  turnNumber: number;
  phase: TurnPhase | null;
  playerState: PlayerState;
  opponentState: OpponentState;
  availableActions: string[];
  lastAction?: ActionSummary;
  playerDeckId: string | null;      // Player's deck ID
  opponentDeckId: string | null;     // Opponent's deck ID
  coinFlipState?: CoinFlipState | null;
  playerHasApproved?: boolean;      // Whether the current player has approved the match
  opponentHasApproved?: boolean;    // Whether the opponent has approved the match
  playerHasDrawnValidHand?: boolean; // Whether the current player has drawn a valid hand
  opponentHasDrawnValidHand?: boolean; // Whether the opponent has drawn a valid hand
  coinTossResult?: PlayerIdentifier | null; // Result of the coin toss (PLAYER1 or PLAYER2)
  firstPlayer?: PlayerIdentifier | null; // The player who goes first (set after coin toss)
  playerReadyToStart?: boolean; // Whether the current player is ready to start (has completed setup)
  opponentReadyToStart?: boolean; // Whether the opponent is ready to start (has completed setup)
  playerHasConfirmedFirstPlayer?: boolean; // Whether the requesting player has confirmed the coin toss
  opponentHasConfirmedFirstPlayer?: boolean; // Whether the opponent has confirmed the coin toss
  // Legacy fields for backward compatibility
  player1HasConfirmedFirstPlayer?: boolean; // Whether player1 has confirmed first player selection (deprecated, use playerHasConfirmedFirstPlayer)
  player2HasConfirmedFirstPlayer?: boolean; // Whether player2 has confirmed first player selection (deprecated, use opponentHasConfirmedFirstPlayer)
  // Active Pokemon selection fields
  requiresActivePokemonSelection?: boolean; // True if current player needs to select an active Pokemon
  playersRequiringActiveSelection?: PlayerIdentifier[]; // Array of players who still need to select
}

/**
 * Start match request
 */
export interface StartMatchRequest {
  playerId: string;
  firstPlayer: PlayerIdentifier;
}

