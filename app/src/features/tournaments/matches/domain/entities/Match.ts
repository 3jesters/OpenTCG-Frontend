/**
 * OpenTCG Frontend - Match Entity
 * Domain entity with business logic for matches
 */

import {
  MatchResponse,
  MatchState,
  PlayerIdentifier,
  MatchResult,
  WinCondition,
  PlayerType,
} from '../types/match.types';

/**
 * Match entity class with business logic
 */
export class Match implements MatchResponse {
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

  constructor(data: MatchResponse) {
    this.id = data.id;
    this.tournamentId = data.tournamentId;
    this.player1Id = data.player1Id;
    this.player2Id = data.player2Id;
    this.player1DeckId = data.player1DeckId;
    this.player2DeckId = data.player2DeckId;
    this.player1Type = data.player1Type ?? null;
    this.player2Type = data.player2Type ?? null;
    this.state = data.state;
    this.currentPlayer = data.currentPlayer;
    this.firstPlayer = data.firstPlayer;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.startedAt = data.startedAt;
    this.endedAt = data.endedAt;
    this.winnerId = data.winnerId;
    this.result = data.result;
    this.winCondition = data.winCondition;
    this.cancellationReason = data.cancellationReason;
  }

  /**
   * Check if match is waiting for players
   */
  isWaitingForPlayers(): boolean {
    return this.state === MatchState.WAITING_FOR_PLAYERS;
  }

  /**
   * Check if match can be joined
   */
  canJoin(): boolean {
    return (
      this.state === MatchState.WAITING_FOR_PLAYERS &&
      this.player2Id === null
    );
  }

  /**
   * Check if player is part of this match
   */
  isPlayerInMatch(playerId: string): boolean {
    return this.player1Id === playerId || this.player2Id === playerId;
  }

  /**
   * Get opponent ID for a given player
   */
  getOpponentId(playerId: string): string | null {
    if (this.player1Id === playerId) {
      return this.player2Id;
    }
    if (this.player2Id === playerId) {
      return this.player1Id;
    }
    return null;
  }

  /**
   * Check if match has both players
   */
  hasBothPlayers(): boolean {
    return this.player1Id !== null && this.player2Id !== null;
  }

  /**
   * Check if match is in a terminal state
   */
  isTerminal(): boolean {
    return (
      this.state === MatchState.MATCH_ENDED ||
      this.state === MatchState.CANCELLED
    );
  }

  /**
   * Check if match is active (in progress)
   */
  isActive(): boolean {
    return (
      this.state === MatchState.PLAYER_TURN ||
      this.state === MatchState.BETWEEN_TURNS ||
      this.state === MatchState.INITIAL_SETUP
    );
  }

  /**
   * Check if match has an AI player
   */
  hasAiPlayer(): boolean {
    return this.player1Type === 'AI' || this.player2Type === 'AI';
  }

  /**
   * Check if a specific player is an AI
   */
  isAiPlayer(playerId: string): boolean {
    if (this.player1Id === playerId) {
      return this.player1Type === 'AI';
    }
    if (this.player2Id === playerId) {
      return this.player2Type === 'AI';
    }
    return false;
  }

  /**
   * Get the player type for a given player ID
   */
  getPlayerType(playerId: string): PlayerType | null {
    if (this.player1Id === playerId) {
      return this.player1Type;
    }
    if (this.player2Id === playerId) {
      return this.player2Type;
    }
    return null;
  }
}

