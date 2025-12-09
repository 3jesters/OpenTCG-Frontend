/**
 * OpenTCG Frontend - First Player Selection State Component
 * Displays coin toss result and allows players to confirm first player selection
 * 
 * Flow:
 * 1. Both players complete initial setup → State transitions to FIRST_PLAYER_SELECTION
 * 2. First player confirms → Coin toss happens immediately → coinTossResult is set
 * 3. First player can see the coin toss result
 * 4. Second player confirms → Match transitions to PLAYER_TURN
 */

import React, { useState, useEffect } from 'react';
import { MatchStateResponse, PlayerActionType, PlayerIdentifier } from '../../../domain/types/match.types';
import { ActionData } from '../../../../../../shared/types/common.types';
import { getPlayerIdentifier } from '../../../application/utils/playerUtils';

interface FirstPlayerSelectionStateProps {
  matchState: MatchStateResponse;
  playerId: string | null | undefined;
  onAction?: (actionType: string, actionData: ActionData) => void;
}

export const FirstPlayerSelectionState: React.FC<FirstPlayerSelectionStateProps> = ({
  matchState,
  playerId,
  onAction,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Get player identifier
  const myPlayerIdentifier = getPlayerIdentifier(playerId);
  
  // Get confirmation status from player-relative fields
  // Server sends: playerHasConfirmedFirstPlayer (requesting player) and opponentHasConfirmedFirstPlayer (opponent)
  // These fields are relative to the requesting player, so we can use them directly
  const hasConfirmedValue = matchState.playerHasConfirmedFirstPlayer ?? false;
  const opponentHasConfirmedValue = matchState.opponentHasConfirmedFirstPlayer ?? false;
  
  // Fallback to legacy absolute fields if player-relative fields not available (backward compatibility)
  const player1HasConfirmed = matchState.player1HasConfirmedFirstPlayer ?? false;
  const player2HasConfirmed = matchState.player2HasConfirmedFirstPlayer ?? false;
  
  // Use player-relative fields if available, otherwise fall back to absolute fields
  const finalHasConfirmed = matchState.playerHasConfirmedFirstPlayer !== undefined 
    ? hasConfirmedValue 
    : (myPlayerIdentifier === PlayerIdentifier.PLAYER1 ? player1HasConfirmed : player2HasConfirmed);
  
  const finalOpponentHasConfirmed = matchState.opponentHasConfirmedFirstPlayer !== undefined
    ? opponentHasConfirmedValue
    : (myPlayerIdentifier === PlayerIdentifier.PLAYER1 ? player2HasConfirmed : player1HasConfirmed);
  
  // Get coin toss result and first player
  const coinTossResult = matchState.coinTossResult;
  const firstPlayer = matchState.firstPlayer;
  
  // Check if CONFIRM_FIRST_PLAYER action is available
  const canConfirmAction = matchState.availableActions.includes(PlayerActionType.CONFIRM_FIRST_PLAYER);
  
  // Check if player can confirm
  // Note: Coin toss happens automatically when the first player confirms
  // Button should be available if: player hasn't confirmed yet AND action is available
  const canConfirm = !finalHasConfirmed && canConfirmAction;
  
  // Reset processing state when confirmation is successful
  useEffect(() => {
    if (finalHasConfirmed && isProcessing) {
      setIsProcessing(false);
    }
  }, [finalHasConfirmed, isProcessing]);

  const handleConfirmFirstPlayer = () => {
    // Prevent confirmation if already confirmed or currently processing
    if (finalHasConfirmed || isProcessing || !canConfirm) {
      return;
    }

    if (onAction) {
      setIsProcessing(true);
      onAction(PlayerActionType.CONFIRM_FIRST_PLAYER, {});
    }
  };

  // Determine if current player is the first player
  const isFirstPlayer = myPlayerIdentifier && firstPlayer && myPlayerIdentifier === firstPlayer;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-b from-gray-50 to-blue-50">
      <div className="text-center max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8">
          <div className="text-6xl mb-4">🪙</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            First Player Selection
          </h2>
          <p className="text-gray-600 text-lg">
            {coinTossResult && finalHasConfirmed && finalOpponentHasConfirmed
              ? 'Coin toss complete! Match starting...'
              : coinTossResult && finalHasConfirmed && !finalOpponentHasConfirmed
              ? 'Coin toss complete! Waiting for opponent to confirm...'
              : coinTossResult && !finalHasConfirmed && finalOpponentHasConfirmed
              ? 'Coin toss complete! Please confirm to proceed...'
              : finalHasConfirmed && !finalOpponentHasConfirmed
              ? 'Waiting for opponent to confirm...'
              : 'Click below to confirm and trigger the coin toss'}
          </p>
        </div>

        {/* Coin Toss Result - Show prominently when available (after first player confirms) */}
        {coinTossResult && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-6 border-2 border-blue-200">
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                  Coin Toss Result
                </h3>
                <div className="text-5xl font-bold text-blue-600 mb-3">
                  {coinTossResult === PlayerIdentifier.PLAYER1 ? 'Player 1' : 'Player 2'}
                </div>
                {firstPlayer && (
                  <p className="text-lg font-semibold text-gray-700">
                    {firstPlayer === PlayerIdentifier.PLAYER1 ? 'Player 1' : 'Player 2'} will go first
                  </p>
                )}
              </div>
              
              {/* Your Status */}
              {myPlayerIdentifier && (
                <div className="border-t pt-4 mt-4">
                  <p className={`text-base font-medium ${isFirstPlayer ? 'text-green-700' : 'text-gray-600'}`}>
                    {isFirstPlayer 
                      ? '🎯 You will take the first turn'
                      : '⏳ Your opponent will take the first turn'}
                  </p>
                </div>
              )}
              
              {/* Waiting for second player */}
              {finalHasConfirmed && !finalOpponentHasConfirmed && (
                <div className="border-t pt-4 mt-4">
                  <p className="text-sm text-orange-600 font-medium">
                    ⏳ Waiting for opponent to confirm the coin toss result...
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Instructions - Show before coin toss (when first player hasn't confirmed yet) */}
        {!coinTossResult && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                How it works:
              </h3>
              <ol className="text-left space-y-2 text-gray-700 list-decimal list-inside">
                <li>Click "Confirm" below to trigger the coin toss</li>
                <li>The coin toss will randomly determine who goes first</li>
                <li>Both players must confirm the coin toss result</li>
                <li>The match will begin after both players confirm</li>
              </ol>
            </div>
          </div>
        )}

        {/* Confirmation Status */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 border border-gray-200">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Confirmation Status
            </h3>
            
            {/* Coin Toss Result in Status Section */}
            {coinTossResult && (
              <div className="mb-4 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
                <div className="text-center">
                  <p className="text-sm font-semibold text-blue-800 mb-1">Coin Toss Result</p>
                  <p className="text-xl font-bold text-blue-600">
                    {coinTossResult === PlayerIdentifier.PLAYER1 ? 'Player 1' : 'Player 2'} Wins
                  </p>
                  {firstPlayer && (
                    <p className="text-sm text-blue-700 mt-1">
                      {firstPlayer === PlayerIdentifier.PLAYER1 ? 'Player 1' : 'Player 2'} goes first
                    </p>
                  )}
                </div>
              </div>
            )}
            
            <div className="flex justify-center gap-6">
              <div className={`px-6 py-3 rounded-lg border-2 ${finalHasConfirmed ? 'bg-green-50 border-green-300 text-green-800' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                <div className="font-semibold mb-1">You</div>
                <div className="text-sm">{finalHasConfirmed ? '✓ Confirmed' : '⏳ Pending'}</div>
                {/* Show coin toss result for this player if available */}
                {coinTossResult && myPlayerIdentifier && (
                  <div className="text-xs mt-1 font-medium">
                    {coinTossResult === myPlayerIdentifier ? '🎯 Goes first' : '⏳ Goes second'}
                  </div>
                )}
              </div>
              <div className={`px-6 py-3 rounded-lg border-2 ${finalOpponentHasConfirmed ? 'bg-green-50 border-green-300 text-green-800' : 'bg-gray-50 border-gray-200 text-gray-600'}`}>
                <div className="font-semibold mb-1">Opponent</div>
                <div className="text-sm">{finalOpponentHasConfirmed ? '✓ Confirmed' : '⏳ Pending'}</div>
                {/* Show coin toss result for opponent if available */}
                {coinTossResult && myPlayerIdentifier && (
                  <div className="text-xs mt-1 font-medium">
                    {coinTossResult !== myPlayerIdentifier ? '🎯 Goes first' : '⏳ Goes second'}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                {finalHasConfirmed && finalOpponentHasConfirmed && coinTossResult
                  ? '✓ Both players have confirmed. Match starting...'
                  : finalHasConfirmed && !finalOpponentHasConfirmed && coinTossResult
                  ? '✓ You have confirmed. Coin toss complete! Waiting for opponent to confirm the result...'
                  : finalHasConfirmed && !finalOpponentHasConfirmed && !coinTossResult
                  ? '✓ You have confirmed. Coin toss is being performed...'
                  : finalOpponentHasConfirmed && !finalHasConfirmed && coinTossResult
                  ? '✓ Opponent has confirmed. Coin toss complete! Please confirm the result below to proceed.'
                  : finalOpponentHasConfirmed && !finalHasConfirmed && !coinTossResult
                  ? '✓ Opponent has confirmed. Please confirm below to trigger the coin toss.'
                  : 'Click the button below to confirm and trigger the coin toss.'}
              </p>
            </div>
          </div>
        </div>

        {/* Confirm Button - Only show if player hasn't confirmed yet */}
        {canConfirm && (
          <div className="space-y-3">
            <button
              onClick={handleConfirmFirstPlayer}
              disabled={isProcessing}
              className="px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg text-lg w-full max-w-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Confirm'}
            </button>
            {!finalHasConfirmed && !finalOpponentHasConfirmed && (
              <p className="text-sm text-gray-500">
                Click above to confirm and trigger the coin toss
              </p>
            )}
            {!finalHasConfirmed && finalOpponentHasConfirmed && coinTossResult && (
              <p className="text-sm text-green-600 font-medium">
                Opponent has confirmed. Coin toss complete! Please confirm above to proceed.
              </p>
            )}
            {!finalHasConfirmed && finalOpponentHasConfirmed && !coinTossResult && (
              <p className="text-sm text-green-600 font-medium">
                Opponent has confirmed. Click above to trigger the coin toss.
              </p>
            )}
          </div>
        )}

        {/* Waiting Indicator - After first player confirms, before coin toss */}
        {finalHasConfirmed && !finalOpponentHasConfirmed && !coinTossResult && (
          <div className="flex items-center justify-center gap-3 text-gray-600 mt-4">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span className="font-medium">Coin toss is being performed...</span>
          </div>
        )}

        {/* Waiting for opponent after coin toss - After first player confirms and coin toss is done */}
        {finalHasConfirmed && !finalOpponentHasConfirmed && coinTossResult && (
          <div className="flex items-center justify-center gap-3 text-orange-600 mt-4">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-orange-600"></div>
            <span className="font-medium">Coin toss complete! Waiting for opponent to confirm...</span>
          </div>
        )}

        {/* Match starting - After both players confirm and coin toss is done */}
        {finalHasConfirmed && finalOpponentHasConfirmed && coinTossResult && (
          <div className="flex items-center justify-center gap-3 text-green-600 mt-4">
            <div className="text-2xl">✓</div>
            <span className="font-semibold text-lg">Both players confirmed! Match starting...</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FirstPlayerSelectionState;

