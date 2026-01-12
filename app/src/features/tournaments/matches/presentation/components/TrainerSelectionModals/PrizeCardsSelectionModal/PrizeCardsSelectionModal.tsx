/**
 * OpenTCG Frontend - Prize Cards Selection Modal
 * Modal for selecting prize cards (extends PrizeSelectionModal functionality)
 */

import React from 'react';
import {
  PlayerState,
  OpponentState,
  PlayerIdentifier,
} from '../../../../domain/types/match.types';
import { CardSummary } from '../../../../../../../types';
import { GameCard } from '../../GameCard';
import { useMatchContext } from '../../../../application/state/MatchContext';

interface PrizeCardsSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onSelect: (prizeIndex: number) => void;
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
  title?: string;
  description?: string;
}

export const PrizeCardsSelectionModal: React.FC<
  PrizeCardsSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  playerState,
  opponentState,
  playerCards: _playerCards,
  opponentCards: _opponentCards,
  onSelect,
  onClose,
  onCardDoubleClick: _onCardDoubleClick,
  title = 'Select Prize Card',
  description,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  
  if (!isOpen || !currentPlayerIdentifier) {
    return null;
  }

  // Determine if we're targeting the current player or opponent
  const isPlayerPrizes = targetPlayer === currentPlayerIdentifier;
  const prizeCount = isPlayerPrizes
    ? playerState?.prizeCardsRemaining || 0
    : opponentState?.prizeCardsRemaining || 0;

  const defaultDescription = isPlayerPrizes
    ? 'Select one of your prize cards'
    : "Select one of your opponent's prize cards";

  const prizeCards = Array.from(
    { length: prizeCount },
    (_, i) => `prize-${i}`
  );

  if (prizeCards.length === 0) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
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
          {description || defaultDescription}
        </p>

        {/* Prize cards in 2-column grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {prizeCards.map((_cardId, index) => (
            <button
              key={index}
              onClick={() => onSelect(index)}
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

export default PrizeCardsSelectionModal;
