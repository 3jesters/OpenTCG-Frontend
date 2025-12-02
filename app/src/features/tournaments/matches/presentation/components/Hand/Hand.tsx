/**
 * OpenTCG Frontend - Hand Component
 * Displays player hand with horizontal scroll
 */

import React from 'react';
import { GameCard } from '../GameCard';
import { CardSummary } from '../../../../../../types';

interface HandProps {
  cardIds: string[];
  cards?: Map<string, CardSummary>; // Optional map of cardId to card data
  isOpponent?: boolean;
  onCardClick?: (cardId: string, instanceKey: string) => void; // instanceKey is unique identifier for this card instance
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-click to show card details
  selectedCardInstance?: string | null; // Unique identifier for selected card instance (e.g., "hand-0-cardId")
}

export const Hand: React.FC<HandProps> = ({
  cardIds,
  cards,
  isOpponent = false,
  onCardClick,
  onCardDoubleClick,
  selectedCardInstance,
}) => {

  if (isOpponent) {
    // Opponent hand - show face-down cards, centered
    if (cardIds.length === 0) {
      return <div className="h-24 flex items-center justify-center text-gray-400 text-sm">No cards in hand</div>;
    }

    return (
      <div className="flex gap-2 items-center justify-center flex-wrap">
        {cardIds.map((cardId, index) => (
          <div key={`${cardId}-${index}`} className="w-16 h-24 flex-shrink-0">
            <GameCard 
              cardId={cardId} 
              card={cards?.get(cardId)} 
              isFaceDown 
              onDoubleClick={cardId ? () => onCardDoubleClick?.(cardId) : undefined}
            />
          </div>
        ))}
      </div>
    );
  }

  // Player hand - show cards face-up with horizontal scroll, always centered
  if (cardIds.length === 0) {
    return <div className="h-28 flex items-center justify-center text-gray-400 text-sm">No cards in hand</div>;
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-3 min-w-max px-2 justify-center mx-auto">
        {cardIds.map((cardId, index) => {
          const instanceKey = `hand-${index}-${cardId}`;
          return (
            <div
              key={`${cardId}-${index}`}
              className="w-20 h-28 flex-shrink-0"
              onClick={() => onCardClick?.(cardId, instanceKey)}
            >
              <GameCard
                cardId={cardId}
                card={cards?.get(cardId)}
                isSelectable={!!onCardClick}
                isSelected={selectedCardInstance === instanceKey}
                onDoubleClick={() => onCardDoubleClick?.(cardId)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Hand;

