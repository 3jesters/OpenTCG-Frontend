/**
 * OpenTCG Frontend - Match Status Bar Component
 * Shows turn number, phase, current player, and match state
 */

import React from 'react';
import { MatchState, TurnPhase, PlayerIdentifier } from '../../../domain/types/match.types';

interface MatchStatusBarProps {
  state: MatchState;
  turnNumber?: number;
  phase?: TurnPhase | null;
  currentPlayer?: PlayerIdentifier | null;
  isConnected?: boolean;
  isAiTurn?: boolean;
  isOpponentAi?: boolean;
}

export const MatchStatusBar: React.FC<MatchStatusBarProps> = ({
  state,
  turnNumber,
  phase,
  currentPlayer,
  isConnected = true,
  isAiTurn = false,
  isOpponentAi = false,
}) => {
  const getStateColor = (matchState: MatchState): string => {
    switch (matchState) {
      case MatchState.PLAYER_TURN:
        return 'bg-green-500';
      case MatchState.BETWEEN_TURNS:
        return 'bg-yellow-500';
      case MatchState.WAITING_FOR_PLAYERS:
        return 'bg-blue-500';
      case MatchState.MATCH_ENDED:
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const formatState = (matchState: MatchState): string => {
    return matchState
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatPhase = (phase: TurnPhase | null | undefined): string => {
    if (!phase) return 'N/A';
    return phase.charAt(0) + phase.slice(1).toLowerCase();
  };

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Left side - Match info */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${getStateColor(state)}`} />
              <span className="font-semibold text-gray-700">
                {formatState(state)}
              </span>
            </div>

            {turnNumber !== undefined && (
              <div className="text-sm text-gray-600">
                Turn: <span className="font-semibold">{turnNumber}</span>
              </div>
            )}

            {phase && (
              <div className="text-sm text-gray-600">
                Phase: <span className="font-semibold">{formatPhase(phase)}</span>
              </div>
            )}

            {currentPlayer && (
              <div className="text-sm text-gray-600">
                Current Player: <span className="font-semibold">{currentPlayer}</span>
                {isAiTurn && (
                  <span className="ml-2 px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                    AI Turn
                  </span>
                )}
              </div>
            )}
            {isOpponentAi && !isAiTurn && (
              <div className="text-sm text-gray-600">
                <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                  vs AI
                </span>
              </div>
            )}
          </div>

          {/* Right side - Connection status */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-xs text-gray-500">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MatchStatusBar;

