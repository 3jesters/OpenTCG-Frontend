/**
 * OpenTCG Frontend - Prize Selection Modal
 * Modal for selecting a prize card when a Pokemon is knocked out
 */

import React from 'react';
import { CardSummary } from '../../../../../../types';
import { GameCard } from '../GameCard';

interface PrizeSelectionModalProps {
  isOpen: boolean;
  prizeCards: string[]; // Card IDs of prize cards
  playerCards?: Map<string, CardSummary>; // Card data for display (not used currently as prizes are face-down)
  onSelectPrize: (prizeIndex: number) => void;
  onClose?: () => void;
}

export const PrizeSelectionModal: React.FC<PrizeSelectionModalProps> = ({
  isOpen,
  prizeCards,
  playerCards: _playerCards, // Not used currently as prizes are shown face-down
  onSelectPrize,
  onClose,
}) => {
  if (!isOpen || prizeCards.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">
            Select a Prize Card
          </h3>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              aria-label="Close"
            >
              ×
            </button>
          )}
        </div>
        
        <p className="text-gray-600 mb-6">
          Your opponent's Pokemon was knocked out! Select one prize card to add to your hand.
        </p>

        {/* Prize cards in 2-column grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {prizeCards.map((_cardId, index) => (
            <button
              key={index}
              onClick={() => onSelectPrize(index)}
              className="flex flex-col items-center p-4 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
            >
              <div className="w-32 h-44 mb-2">
                <GameCard
                  cardId=""
                  card={undefined}
                  isFaceDown={true}
                />
              </div>
              <span className="text-sm font-semibold text-gray-700">
                Prize {index + 1}
              </span>
            </button>
          ))}
        </div>

        <div className="text-center text-sm text-gray-500">
          Click on a prize card to select it
        </div>
      </div>
    </div>
  );
};

export default PrizeSelectionModal;

