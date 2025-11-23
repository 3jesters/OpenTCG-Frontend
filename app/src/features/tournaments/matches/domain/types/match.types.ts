/**
 * OpenTCG Frontend - Match Domain Types
 * TypeScript types and interfaces for match domain
 */

/**
 * Match state enum
 */
export enum MatchState {
  CREATED = 'CREATED',
  WAITING_FOR_PLAYERS = 'WAITING_FOR_PLAYERS',
  DECK_VALIDATION = 'DECK_VALIDATION',
  PRE_GAME_SETUP = 'PRE_GAME_SETUP',
  INITIAL_SETUP = 'INITIAL_SETUP',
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
 * Match response from API (complete match data)
 */
export interface MatchResponse {
  id: string;
  tournamentId: string;
  player1Id: string | null;
  player2Id: string | null;
  player1DeckId: string | null;
  player2DeckId: string | null;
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

