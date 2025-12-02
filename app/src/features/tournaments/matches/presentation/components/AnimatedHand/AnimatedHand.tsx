/**
 * OpenTCG Frontend - Animated Hand Component
 * Displays hand with cards appearing one by one animation
 */

import React from 'react';
import { GameCard } from '../GameCard';
import { CardSummary } from '../../../../../../types';
import '../../../../../../styles/animations.css';

interface AnimatedHandProps {
  cardIds: string[];
  cards?: Map<string, CardSummary>;
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  selectedCardInstance?: string | null;
  isAnimating?: boolean;
}

export const AnimatedHand: React.FC<AnimatedHandProps> = ({
  cardIds,
  cards,
  onCardClick,
  onCardDoubleClick,
  selectedCardInstance,
  isAnimating = false,
}) => {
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
              className={`w-20 h-28 flex-shrink-0 ${
                isAnimating
                  ? 'card-draw'
                  : 'opacity-100'
              }`}
              style={{
                animationDelay: isAnimating ? `${index * 150}ms` : '0ms',
                animationFillMode: isAnimating ? 'forwards' : 'none',
              }}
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

export default AnimatedHand;

