/**
 * OpenTCG Frontend - Match Ended State Component
 * Displays winner and match summary
 */

import React from 'react';
import { MatchStateResponse, MatchResult, PlayerIdentifier } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameBoard } from '../GameBoard';

interface MatchEndedStateProps {
  matchState: MatchStateResponse;
  playerId: string | null | undefined;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onCardDoubleClick?: (cardId: string) => void;
}

export const MatchEndedState: React.FC<MatchEndedStateProps> = ({
  matchState,
  playerId,
  playerCards,
  opponentCards,
  onCardDoubleClick,
}) => {
  // Determine if player won
  const isPlayer1 = playerId?.includes('1') || playerId?.toUpperCase().includes('PLAYER1');
  const isPlayer2 = playerId?.includes('2') || playerId?.toUpperCase().includes('PLAYER2');
  
  // Note: Match result would come from matchState if available
  // For now, we'll show a generic end screen
  const getWinnerMessage = (): string => {
    // This would need to come from matchState.result if available
    return 'Match Ended';
  };

  return (
    <div className="flex flex-col h-full">
      {/* Winner Banner */}
      <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 border-b-4 border-yellow-700 p-6 text-center">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-3xl font-bold text-white mb-2">
          {getWinnerMessage()}
        </h2>
        <p className="text-yellow-100">
          Thank you for playing!
        </p>
      </div>

      {/* Final Game Board */}
      <div className="flex-1 min-h-0 overflow-hidden opacity-90">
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

export default MatchEndedState;

