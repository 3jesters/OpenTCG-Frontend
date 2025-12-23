/**
 * OpenTCG Frontend - Match Ended State Component
 * Displays winner and match summary
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MatchStateResponse } from '../../../domain/types/match.types';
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
  playerId: _playerId,
  playerCards,
  opponentCards,
  onCardDoubleClick,
}) => {
  const navigate = useNavigate();
  // Determine if the current player won
  // Player wins if:
  // 1. They have 0 prize cards remaining (collected all prizes)
  // 2. Opponent has no active Pokemon and no bench Pokemon
  // 3. Opponent has 0 cards in deck (deck out)
  const playerWon = 
    matchState.playerState.prizeCardsRemaining === 0 ||
    (matchState.opponentState.activePokemon === null && 
     (matchState.opponentState.benchCount === 0 || matchState.opponentState.bench.length === 0)) ||
    matchState.opponentState.deckCount === 0;

  // Opponent wins if:
  // 1. They have 0 prize cards remaining
  // 2. Player has no active Pokemon and no bench Pokemon
  // 3. Player has 0 cards in deck (deck out)
  const opponentWon = 
    matchState.opponentState.prizeCardsRemaining === 0 ||
    (matchState.playerState.activePokemon === null && 
     matchState.playerState.bench.length === 0) ||
    matchState.playerState.deckCount === 0;

  // Determine if it's a draw (both conditions met simultaneously, or neither)
  const isDraw = (playerWon && opponentWon) || (!playerWon && !opponentWon);

  // Render winner UI
  if (playerWon && !isDraw) {
    return (
      <div className="flex flex-col h-full">
        {/* Winner Banner */}
        <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 border-b-4 border-yellow-700 p-6 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Victory!
          </h2>
          <p className="text-yellow-100 mb-4">
            Congratulations! You won the match!
          </p>
          <button
            onClick={() => navigate('/tournaments')}
            className="px-6 py-2 bg-white text-yellow-700 font-semibold rounded-lg shadow-md hover:bg-yellow-50 transition-colors"
          >
            Return to Tournaments
          </button>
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
  }

  // Render loser UI
  if (opponentWon && !isDraw) {
    return (
      <div className="flex flex-col h-full">
        {/* Loser Banner */}
        <div className="bg-gradient-to-r from-gray-600 to-gray-800 border-b-4 border-gray-900 p-6 text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-3xl font-bold text-white mb-2">
            Defeat
          </h2>
          <p className="text-gray-200 mb-4">
            Better luck next time!
          </p>
          <button
            onClick={() => navigate('/tournaments')}
            className="px-6 py-2 bg-white text-gray-700 font-semibold rounded-lg shadow-md hover:bg-gray-50 transition-colors"
          >
            Return to Tournaments
          </button>
        </div>

        {/* Final Game Board */}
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
  }

  // Render draw UI (fallback)
  return (
    <div className="flex flex-col h-full">
      {/* Draw Banner */}
      <div className="bg-gradient-to-r from-blue-400 to-blue-600 border-b-4 border-blue-700 p-6 text-center">
        <div className="text-6xl mb-4">🤝</div>
        <h2 className="text-3xl font-bold text-white mb-2">
          Match Ended
        </h2>
        <p className="text-blue-100 mb-4">
          The match ended in a draw.
        </p>
        <button
          onClick={() => navigate('/tournaments')}
          className="px-6 py-2 bg-white text-blue-700 font-semibold rounded-lg shadow-md hover:bg-blue-50 transition-colors"
        >
          Return to Tournaments
        </button>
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

