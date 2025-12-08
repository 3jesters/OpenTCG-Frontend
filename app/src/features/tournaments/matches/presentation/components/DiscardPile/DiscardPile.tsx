/**
 * OpenTCG Frontend - Discard Pile Component
 * Displays discard count and top card visible
 */

import React, { useState } from 'react';
import { GameCard } from '../GameCard';
import { CardSummary } from '../../../../../../types';
import { CARD_BACK_IMAGE_URL } from '../../../../../../shared/constants/cards';

interface DiscardPileProps {
  discardCount: number;
  topCard?: CardSummary | null;
  onClick?: () => void;
  onDoubleClick?: () => void;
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
  onDoubleClick,
  isOpponent: _isOpponent = false,
}) => {
  const [imageError, setImageError] = useState(false);

  const handleDoubleClick = () => {
    if (onDoubleClick && discardCount > 0) {
      onDoubleClick();
    }
  };

  return (
    <div
      className={`
        flex flex-col items-center justify-center
        ${onClick || onDoubleClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''}
      `}
      onClick={onClick}
      onDoubleClick={handleDoubleClick}
      role={onClick || onDoubleClick ? 'button' : undefined}
      tabIndex={onClick || onDoubleClick ? 0 : undefined}
    >
      {/* Face-down card stack visual - same as deck */}
      {discardCount > 0 ? (
        <div className="relative w-16 h-20 mb-2">
          {topCard ? (
            // If we have card data, show the actual card
            <GameCard
              cardId={topCard.cardId}
              card={topCard}
              isFaceDown={false}
              onDoubleClick={handleDoubleClick}
            />
          ) : (
            // Otherwise show card back image like deck
            <>
              {/* Base card with card back image */}
              <div className="absolute inset-0 rounded-lg shadow-lg border-2 border-gray-800 overflow-hidden">
                {!imageError ? (
                  <img
                    src={CARD_BACK_IMAGE_URL}
                    alt="Card Back"
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                    <div className="text-white text-2xl font-bold">?</div>
                  </div>
                )}
              </div>
              {/* Stack effect - additional cards behind */}
              {discardCount > 1 && (
                <>
                  <div className="absolute top-1 left-1 right-1 bottom-1 rounded-lg border-2 border-gray-700 opacity-80 overflow-hidden">
                    {!imageError ? (
                      <img
                        src={CARD_BACK_IMAGE_URL}
                        alt="Card Back"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-blue-700 to-blue-900"></div>
                    )}
                  </div>
                  {discardCount > 2 && (
                    <div className="absolute top-2 left-2 right-2 bottom-2 rounded-lg border-2 border-gray-600 opacity-60 overflow-hidden">
                      {!imageError ? (
                        <img
                          src={CARD_BACK_IMAGE_URL}
                          alt="Card Back"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-blue-800 to-blue-950"></div>
                      )}
                    </div>
                  )}
                </>
              )}
            </>
          )}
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

