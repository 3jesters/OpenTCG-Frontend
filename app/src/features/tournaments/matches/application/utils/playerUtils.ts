/**
 * OpenTCG Frontend - Player Utilities
 * Utilities for working with player identifiers
 */

import { PlayerIdentifier } from '../../domain/types/match.types';

/**
 * Get player identifier from player ID string
 * Assumes player IDs follow pattern: "player-1" -> PLAYER1, "player-2" -> PLAYER2
 * 
 * @param playerId - Player ID string (e.g., "player-1", "player-2")
 * @returns PlayerIdentifier or null if unable to determine
 */
export function getPlayerIdentifier(playerId: string | null | undefined): PlayerIdentifier | null {
  if (!playerId) return null;

  // Handle various player ID formats
  const normalized = playerId.toLowerCase().trim();

  // Check for explicit PLAYER1/PLAYER2 in the ID
  if (normalized.includes('player1') || normalized.includes('player-1') || normalized === '1') {
    return PlayerIdentifier.PLAYER1;
  }

  if (normalized.includes('player2') || normalized.includes('player-2') || normalized === '2') {
    return PlayerIdentifier.PLAYER2;
  }

  // Try to extract number from ID
  const match = normalized.match(/(\d+)/);
  if (match && match[1]) {
    const num = parseInt(match[1], 10);
    if (num === 1) return PlayerIdentifier.PLAYER1;
    if (num === 2) return PlayerIdentifier.PLAYER2;
  }

  // Default: if we can't determine, return null
  return null;
}

/**
 * Check if it's the current player's turn
 * 
 * @param currentPlayer - Current player identifier from match state
 * @param playerId - Player ID string to check against
 * @returns true if it's the player's turn
 */
export function isMyTurn(
  currentPlayer: PlayerIdentifier | null,
  playerId: string | null | undefined
): boolean {
  if (!currentPlayer || !playerId) return false;
  const myIdentifier = getPlayerIdentifier(playerId);
  return currentPlayer === myIdentifier;
}

