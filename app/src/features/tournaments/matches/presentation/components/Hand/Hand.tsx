/**
 * OpenTCG Frontend - Hand Component
 * Displays player hand with horizontal scroll
 */

import React, { useEffect } from 'react';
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
  // Debug: Log card data availability
  React.useEffect(() => {
    if (cardIds.length > 0) {
      const cardsFound = cardIds.filter(id => cards?.has(id)).length;
      const cardsMissing = cardIds.filter(id => !cards?.has(id)).length;
      console.log(`Hand: ${cardsFound}/${cardIds.length} cards found in cards Map`, {
        totalCardIds: cardIds.length,
        cardsFound,
        cardsMissing,
        cardsMapSize: cards?.size || 0,
        missingCardIds: cardIds.filter(id => !cards?.has(id)),
        availableCardIds: cards ? Array.from(cards.keys()) : [],
      });
    }
  }, [cardIds, cards]);

  if (isOpponent) {
    // Opponent hand - show face-down cards
    return (
      <div className="flex gap-2 items-center">
        {cardIds.map((cardId, index) => (
          <div key={`${cardId}-${index}`} className="w-16 h-24">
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

  // Player hand - show cards face-up with horizontal scroll
  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-3 min-w-max px-2">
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

