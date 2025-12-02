/**
 * OpenTCG Frontend - Deck Pile Component
 * Displays deck count and face-down card stack
 */

import React, { useState } from 'react';
import { CARD_BACK_IMAGE_URL } from '../../../../../../shared/constants/cards';

interface DeckPileProps {
  deckCount: number;
  onClick?: () => void;
  isOpponent?: boolean;
}

/**
 * Component to display deck pile
 * Shows deck count and face-down card stack visual
 * Positioned on right side, top
 */
export const DeckPile: React.FC<DeckPileProps> = ({
  deckCount,
  onClick,
  isOpponent: _isOpponent = false,
}) => {
  const [imageError, setImageError] = useState(false);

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
      {/* Face-down card stack visual */}
      <div className="relative w-16 h-20 mb-2">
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
        {deckCount > 1 && (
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
            {deckCount > 2 && (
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
      </div>

      {/* Deck count */}
      <div className="text-xs font-semibold text-gray-700">
        {deckCount}
      </div>
      <div className="text-xs text-gray-500">Deck</div>
    </div>
  );
};

export default DeckPile;

