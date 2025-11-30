/**
 * OpenTCG Frontend - Revealed Hand Component
 * Displays opponent's revealed hand during INITIAL_SETUP state (reshuffle phase)
 */

import React from 'react';
import { OpponentState, MatchState } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameCard } from '../GameCard';

interface RevealedHandProps {
  opponentState: OpponentState;
  matchState: MatchState;
  cards?: Map<string, CardSummary>; // Optional map of cardId to card data
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-click to show card details
}

/**
 * Check if revealed hand should be displayed
 */
export const shouldShowRevealedHand = (
  matchState: MatchState,
  opponentState: OpponentState
): boolean => {
  return (
    (matchState === MatchState.INITIAL_SETUP || matchState === MatchState.DRAWING_CARDS) &&
    opponentState.revealedHand !== undefined &&
    opponentState.revealedHand.length > 0
  );
};

export const RevealedHand: React.FC<RevealedHandProps> = ({
  opponentState,
  matchState,
  cards,
  onCardDoubleClick,
}) => {
  // Only show during INITIAL_SETUP
  if (!shouldShowRevealedHand(matchState, opponentState)) {
    return null;
  }

  const revealedCardIds = opponentState.revealedHand || [];

  return (
    <div
      className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-4 opacity-75"
      aria-label="Opponent's revealed hand during reshuffle"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-gray-700">
          Opponent's Revealed Hand
        </h3>
        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
          {matchState === MatchState.DRAWING_CARDS ? 'Redraw Phase' : 'Reshuffle Phase'}
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 mb-2">
        {revealedCardIds.map((cardId, index) => {
          const card = cards?.get(cardId);
          return (
            <div
              key={`${cardId}-${index}`}
              className="w-16 h-24 sm:w-20 sm:h-28 flex-shrink-0"
            >
              <GameCard
                cardId={cardId}
                card={card}
                onDoubleClick={onCardDoubleClick ? () => onCardDoubleClick(cardId) : undefined}
                className="opacity-90 transform scale-95 border-2 border-gray-400"
              />
            </div>
          );
        })}
      </div>

      {/* Note */}
      <p className="text-sm text-gray-600 italic mt-2">
        {matchState === MatchState.DRAWING_CARDS
          ? 'Opponent needs to redraw. These cards are revealed.'
          : 'These cards were shown during the initial hand reshuffle.'}
      </p>
    </div>
  );
};

export default RevealedHand;

