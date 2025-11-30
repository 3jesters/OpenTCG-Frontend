/**
 * OpenTCG Frontend - Between Turns State Component
 * Game board (read-only) with processing indicator
 */

import React from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameBoard } from '../GameBoard';

interface BetweenTurnsStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onCardDoubleClick?: (cardId: string) => void;
}

export const BetweenTurnsState: React.FC<BetweenTurnsStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  onCardDoubleClick,
}) => {
  return (
    <div className="flex flex-col h-full relative">
      {/* Processing Overlay */}
      <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 shadow-xl text-center">
          <div className="text-4xl mb-4 animate-spin">⚙️</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            Processing Turn
          </h3>
          <p className="text-sm text-gray-600">
            Please wait while the game processes...
          </p>
        </div>
      </div>

      {/* Game Board (read-only) */}
      <div className="flex-1 min-h-0 overflow-hidden opacity-75">
        <GameBoard
          playerState={matchState.playerState}
          opponentState={matchState.opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          onCardDoubleClick={onCardDoubleClick}
        />
      </div>
    </div>
  );
};

export default BetweenTurnsState;

