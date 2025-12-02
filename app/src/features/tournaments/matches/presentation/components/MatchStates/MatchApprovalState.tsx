/**
 * OpenTCG Frontend - Match Approval State Component
 * Displays approve match button and handles opponent deck visibility
 */

import React from 'react';
import { MatchStateResponse, PlayerActionType } from '../../../domain/types/match.types';
import { ActionData } from '../../../../../../shared/types/common.types';

interface MatchApprovalStateProps {
  matchState: MatchStateResponse;
  onAction?: (actionType: string, actionData: ActionData) => void;
}

export const MatchApprovalState: React.FC<MatchApprovalStateProps> = ({
  matchState,
  onAction,
}) => {
  const canApprove = matchState.availableActions.includes(PlayerActionType.APPROVE_MATCH);
  const opponentDeckId = matchState.opponentDeckId;
  const playerDeckId = matchState.playerDeckId;
  const isOpponentDeckHidden = opponentDeckId === null;

  const handleApproveMatch = () => {
    if (onAction && canApprove) {
      onAction(PlayerActionType.APPROVE_MATCH, {});
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-gradient-to-b from-gray-50 to-blue-50">
      <div className="text-center max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Approve Match
          </h2>
          <p className="text-gray-600 text-lg">
            Both players must approve before the match begins
          </p>
        </div>

        {/* Deck Information */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="space-y-4">
            {/* Player's Deck */}
            <div className="border-b pb-4">
              <h3 className="text-sm font-semibold text-gray-500 mb-2">
                Your Deck
              </h3>
              <p className="text-lg font-medium text-gray-800">
                {playerDeckId || 'Unknown'}
              </p>
            </div>

            {/* Opponent's Deck */}
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-2">
                Opponent's Deck
              </h3>
              {isOpponentDeckHidden ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-medium text-gray-400 italic">
                    Hidden
                  </span>
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                    Will be revealed after approval
                  </span>
                </div>
              ) : (
                <p className="text-lg font-medium text-gray-800">
                  {opponentDeckId}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Approval Status */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-800">
            {canApprove
              ? 'Click the button below to approve the match. Both players must approve before proceeding.'
              : 'You have approved the match. Waiting for opponent to approve...'}
          </p>
        </div>

        {/* Approve Button */}
        {canApprove && (
          <button
            onClick={handleApproveMatch}
            className="px-8 py-4 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-lg text-lg w-full max-w-md"
          >
            Approve Match
          </button>
        )}

        {/* Waiting Indicator */}
        {!canApprove && (
          <div className="flex items-center justify-center gap-3 text-gray-600">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <span>Waiting for opponent to approve...</span>
          </div>
        )}

        {/* Info Note */}
        <div className="mt-6 text-sm text-gray-500">
          <p>
            After both players approve, the coin toss will determine who goes first,
            and the match will begin.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MatchApprovalState;



