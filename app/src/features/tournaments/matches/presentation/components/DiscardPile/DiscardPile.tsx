/**
 * OpenTCG Frontend - Discard Pile Component
 * Displays discard count and top card visible
 */

import React from 'react';
import { GameCard } from '../GameCard';
import { CardSummary } from '../../../../../../types';

interface DiscardPileProps {
  discardCount: number;
  topCard?: CardSummary | null;
  onClick?: () => void;
  isOpponent?: boolean;
}

/**
 * Component to display discard pile
 * Shows discard count and top card (face up)
 * Positioned on right side, bottom
 */
export const DiscardPile: React.FC<DiscardPileProps> = ({
  discardCount,
  topCard,
  onClick,
  isOpponent: _isOpponent = false,
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center
        ${onClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''}
      `}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* Top card visible */}
      {topCard && discardCount > 0 ? (
        <div className="w-16 h-20 mb-2">
          <GameCard
            cardId={topCard.cardId}
            card={topCard}
            isFaceDown={false}
            onDoubleClick={onClick}
          />
        </div>
      ) : (
        <div className="w-16 h-20 mb-2 bg-gray-200 rounded-lg border-2 border-gray-300 flex items-center justify-center">
          <div className="text-gray-400 text-xs">Empty</div>
        </div>
      )}

      {/* Discard count */}
      <div className="text-xs font-semibold text-gray-700">
        {discardCount}
      </div>
      <div className="text-xs text-gray-500">Discard</div>
    </div>
  );
};

export default DiscardPile;

