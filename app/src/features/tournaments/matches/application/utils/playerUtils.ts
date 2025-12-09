/**
 * OpenTCG Frontend - Player Utilities
 * Utilities for working with player identifiers
 */

import { PlayerIdentifier } from '../../domain/types/match.types';

/**
 * Get player identifier from player ID string by comparing with match data
 * This is the most reliable method as it uses actual match data
 * 
 * @param playerId - Player ID string to check
 * @param matchData - Match data with player1Id and player2Id
 * @returns PlayerIdentifier or null if unable to determine
 */
export function getPlayerIdentifierFromMatch(
  playerId: string | null | undefined,
  matchData: { player1Id: string | null; player2Id: string | null } | null | undefined
): PlayerIdentifier | null {
  if (!playerId || !matchData) return null;

  if (matchData.player1Id === playerId) {
    return PlayerIdentifier.PLAYER1;
  }
  if (matchData.player2Id === playerId) {
    return PlayerIdentifier.PLAYER2;
  }

  return null;
}

/**
 * Get player identifier from player ID string
 * Attempts to infer PLAYER1/PLAYER2 from the playerId string pattern
 * 
 * NOTE: This is a fallback method and may not be reliable for all playerId formats.
 * Prefer using getPlayerIdentifierFromMatch() when match data is available.
 * 
 * Supported patterns:
 * - "player-1", "player1", "test-player-1" -> PLAYER1
 * - "player-2", "player2", "test-player-2" -> PLAYER2
 * - Any string ending in "-1" or containing "1" -> PLAYER1
 * - Any string ending in "-2" or containing "2" -> PLAYER2
 * 
 * @param playerId - Player ID string (e.g., "player-1", "player-2", "test-player-2")
 * @returns PlayerIdentifier or null if unable to determine
 */
export function getPlayerIdentifier(playerId: string | null | undefined): PlayerIdentifier | null {
  if (!playerId) return null;

  // Handle various player ID formats
  const normalized = playerId.toLowerCase().trim();

  // Check for explicit PLAYER1/PLAYER2 in the ID (most reliable patterns)
  // Check PLAYER2 first to avoid false positives (e.g., "player-2" contains "player-1")
  if (normalized.includes('player-2') || normalized.includes('player2') || normalized.endsWith('-2') || normalized === '2') {
    return PlayerIdentifier.PLAYER2;
  }

  if (normalized.includes('player-1') || normalized.includes('player1') || normalized.endsWith('-1') || normalized === '1') {
    return PlayerIdentifier.PLAYER1;
  }

  // Try to extract number from ID (fallback)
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
 * @param matchData - Optional match data to improve player identification accuracy
 * @returns true if it's the player's turn
 */
export function isMyTurn(
  currentPlayer: PlayerIdentifier | null,
  playerId: string | null | undefined,
  matchData?: { player1Id: string | null; player2Id: string | null } | null
): boolean {
  if (!currentPlayer || !playerId) return false;
  
  // Use match data if available for more reliable identification
  const myIdentifier = matchData
    ? getPlayerIdentifierFromMatch(playerId, matchData)
    : getPlayerIdentifier(playerId);
    
  if (!myIdentifier) return false;
  
  return currentPlayer === myIdentifier;
}

