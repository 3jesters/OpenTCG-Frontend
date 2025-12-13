/**
 * OpenTCG Frontend - Coin Flip Utilities
 * Utility functions for coin flip approval and state checking
 */

import { CoinFlipState, PlayerIdentifier, MatchStateResponse } from '../../domain/types/match.types';

/**
 * Check if coin flip is needed based on match state
 * @param matchState - Current match state
 * @returns true if coin flip is needed
 */
export function checkCoinFlipNeeded(matchState: MatchStateResponse | null | undefined): boolean {
  if (!matchState) return false;

  return (
    matchState.coinFlipState !== null &&
    matchState.coinFlipState !== undefined &&
    matchState.coinFlipState.status === 'READY_TO_FLIP' &&
    matchState.coinFlipState.results.length === 0 &&
    matchState.availableActions.includes('GENERATE_COIN_FLIP')
  );
}

/**
 * Get approval status for the current player
 * @param coinFlipState - Coin flip state
 * @param myPlayerIdentifier - Current player's identifier
 * @returns Object with approval status for current player and opponent
 */
export function getCoinFlipApprovalStatus(
  coinFlipState: CoinFlipState | null | undefined,
  myPlayerIdentifier: PlayerIdentifier | null
): {
  hasApproved: boolean;
  opponentHasApproved: boolean;
  canApprove: boolean;
} {
  if (!coinFlipState || !myPlayerIdentifier) {
    return {
      hasApproved: false,
      opponentHasApproved: false,
      canApprove: false,
    };
  }

  const isPlayer1 = myPlayerIdentifier === PlayerIdentifier.PLAYER1;
  const hasApproved = isPlayer1
    ? coinFlipState.player1HasApproved ?? false
    : coinFlipState.player2HasApproved ?? false;
  const opponentHasApproved = isPlayer1
    ? coinFlipState.player2HasApproved ?? false
    : coinFlipState.player1HasApproved ?? false;

  // Can approve if status is READY_TO_FLIP, no results yet, and player hasn't approved
  const canApprove =
    coinFlipState.status === 'READY_TO_FLIP' &&
    coinFlipState.results.length === 0 &&
    !hasApproved;

  return {
    hasApproved,
    opponentHasApproved,
    canApprove,
  };
}

/**
 * Get context message for coin flip based on configuration
 * @param coinFlipState - Coin flip state
 * @returns Context message string
 */
export function getCoinFlipContextMessage(coinFlipState: CoinFlipState | null | undefined): string {
  if (!coinFlipState) return 'Flip a coin';

  switch (coinFlipState.context) {
    case 'ATTACK':
      if (coinFlipState.configuration.fixedCount) {
        return `Flip ${coinFlipState.configuration.fixedCount} coin(s) for this attack`;
      } else if (coinFlipState.configuration.countType === 'UNTIL_TAILS') {
        return 'Flip coins until tails appears';
      } else {
        return 'Flip a coin for this attack';
      }
    case 'STATUS_CHECK':
      return `Flip a coin to check if ${coinFlipState.statusEffect || 'status'} is removed`;
    case 'ABILITY':
      return 'Flip a coin for this ability';
    case 'TRAINER':
      return 'Flip a coin for this trainer card';
    default:
      return 'Flip a coin';
  }
}

