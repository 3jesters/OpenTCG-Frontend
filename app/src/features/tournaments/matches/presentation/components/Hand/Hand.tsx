/**
 * OpenTCG Frontend - Hand Component
 * Displays player hand with horizontal scroll
 * Uses condensed mode with overlapping cards when cards exceed available width
 */

import React, { useState, useRef, useLayoutEffect, useMemo, useEffect } from 'react';
import { BarsArrowUpIcon } from '@heroicons/react/24/outline';
import { GameCard } from '../GameCard';
import { CardSummary } from '../../../../../../types';
import { CardType } from '../../../../../../types/enums';

interface HandProps {
  cardIds: string[];
  cards?: Map<string, CardSummary>; // Optional map of cardId to card data
  isOpponent?: boolean;
  onCardClick?: (cardId: string, instanceKey: string) => void; // instanceKey is unique identifier for this card instance
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-click to show card details
  selectedCardInstance?: string | null; // Unique identifier for selected card instance (e.g., "hand-0-cardId")
}

// Normal card dimensions: w-20 (80px) + gap-3 (12px) = ~92px per card
// Condensed card dimensions: 64px width - 32px overlap = ~32px per card after first
const NORMAL_CARD_WIDTH = 80; // w-20
const NORMAL_GAP = 12; // gap-3
const NORMAL_CARD_TOTAL = NORMAL_CARD_WIDTH + NORMAL_GAP;

export const Hand: React.FC<HandProps> = ({
  cardIds,
  cards,
  isOpponent = false,
  onCardClick,
  onCardDoubleClick,
  selectedCardInstance,
}) => {
  const [hoveredCardIndex, setHoveredCardIndex] = useState<number | null>(null);
  const [clickedCardIndex, setClickedCardIndex] = useState<number | null>(null);
  const [isCondensedMode, setIsCondensedMode] = useState(false);
  const [isSorted, setIsSorted] = useState(false);
  const [sortedCardSet, setSortedCardSet] = useState<Set<string>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);

  // Sort cards by type (Pokemon, Trainer, Energy) and then by name when sorting is enabled
  // New cards that join are appended at the end (not automatically sorted)
  const sortedCardIds = useMemo(() => {
    if (!isSorted || isOpponent || !cards) {
      return cardIds;
    }

    // Separate cards into sorted set (cards that were there when sorting was enabled)
    // and new cards (cards added after sorting was enabled)
    const sortedCards: string[] = [];
    const newCards: string[] = [];

    cardIds.forEach((cardId) => {
      if (sortedCardSet.has(cardId)) {
        sortedCards.push(cardId);
      } else {
        newCards.push(cardId);
      }
    });

    // Sort only the cards that were in the sorted set
    // Sort by card type first (Pokemon, Trainer, Energy), then by name within each category
    sortedCards.sort((a, b) => {
      const cardA = cards.get(a);
      const cardB = cards.get(b);
      
      if (!cardA || !cardB) {
        return 0;
      }
      
      // Define card type order: Pokemon, Trainer, Energy
      const typeOrder: Record<CardType, number> = {
        [CardType.POKEMON]: 0,
        [CardType.TRAINER]: 1,
        [CardType.ENERGY]: 2,
      };
      
      const typeA = typeOrder[cardA.cardType] ?? 999;
      const typeB = typeOrder[cardB.cardType] ?? 999;
      
      // First compare by card type
      if (typeA !== typeB) {
        return typeA - typeB;
      }
      
      // If same type, compare by name
      const nameA = cardA.name || '';
      const nameB = cardB.name || '';
      return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
    });

    // Append new cards at the end
    return [...sortedCards, ...newCards];
  }, [cardIds, isSorted, isOpponent, cards, sortedCardSet]);

  // Use sorted cardIds for display
  const displayCardIds = isSorted ? sortedCardIds : cardIds;

  // Reset hover and clicked state when card is deselected
  useEffect(() => {
    if (!selectedCardInstance) {
      // Card was deselected - reset hover and clicked state to return card to hand
      // This ensures the card returns to normal position even if still being hovered
      setHoveredCardIndex(null);
      setClickedCardIndex(null);
    }
  }, [selectedCardInstance]);

  // Measure container width and determine if condensed mode is needed
  // This applies to both player and opponent hands
  useLayoutEffect(() => {
    const checkWidth = () => {
      if (!containerRef.current || displayCardIds.length === 0) {
        setIsCondensedMode(false);
        return;
      }

      const containerWidth = containerRef.current.offsetWidth;
      const padding = 32; // px-2 on both sides = 16px * 2
      const availableWidth = containerWidth - padding;

      // Calculate width needed for normal mode
      const normalModeWidth = displayCardIds.length * NORMAL_CARD_TOTAL - NORMAL_GAP; // Subtract last gap

      // Enable condensed mode only if normal mode would exceed available width
      setIsCondensedMode(normalModeWidth > availableWidth);
    };

    checkWidth();
    
    // Recheck on window resize
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, [displayCardIds.length]);

  // Both player and opponent hands - show cards in one row with horizontal scroll
  if (cardIds.length === 0) {
    return <div className="h-28 flex items-center justify-center text-gray-400 text-sm">No cards in hand</div>;
  }

  const handleSortClick = () => {
    if (!isSorted) {
      // Enable sorting: sort all current cards and track them
      setIsSorted(true);
      setSortedCardSet(new Set(cardIds));
    } else {
      // Disable sorting: return to original order
      setIsSorted(false);
      setSortedCardSet(new Set());
    }
  };

  if (isCondensedMode) {
    // Condensed mode - cards overlap when there are many cards
    return (
      <div className="relative">
        {!isOpponent && (
          <button
            onClick={handleSortClick}
            className={`
              absolute top-0 right-0 z-20
              p-1.5 rounded-md
              transition-colors duration-200
              ${isSorted 
                ? 'bg-blue-500 text-white hover:bg-blue-600' 
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }
              shadow-sm
            `}
            title={isSorted ? 'Disable sorting' : 'Sort cards by type and name'}
            aria-label={isSorted ? 'Disable sorting' : 'Sort cards by type and name'}
          >
            <BarsArrowUpIcon className="w-4 h-4" />
          </button>
        )}
        <div ref={containerRef} className="overflow-x-auto overflow-y-visible pb-2 pt-8">
          <div className="flex items-end justify-center px-4 min-w-max mx-auto relative" style={{ height: '140px' }}>
            {displayCardIds.map((cardId, index) => {
              const instanceKey = `hand-${index}-${cardId}`;
              const isSelected = selectedCardInstance === instanceKey;

              // For opponent, no hover effects - just show cards at normal size
              if (isOpponent) {
                return (
                  <div
                    key={`${cardId}-${index}`}
                    className={`
                      flex-shrink-0 relative
                      ${index > 0 ? '-ml-8' : ''}
                      z-10
                    `}
                    style={{
                      width: '64px',
                      height: '88px',
                    }}
                  >
                    <div className="w-full h-full">
                      <GameCard
                        cardId={cardId}
                        card={cards?.get(cardId)}
                        isFaceDown={true}
                        onDoubleClick={cardId ? () => onCardDoubleClick?.(cardId) : undefined}
                      />
                    </div>
                  </div>
                );
              }

              // Player hand with hover effects
              const isHovered = hoveredCardIndex === index;
              const isClicked = clickedCardIndex === index;
              const isElevated = isHovered || isClicked;

              return (
                <div
                  key={`${cardId}-${index}`}
                  className={`
                    flex-shrink-0 relative
                    transition-all duration-300 ease-out
                    ${index > 0 ? '-ml-8' : ''}
                    ${isElevated ? 'z-50' : 'z-10'}
                    cursor-pointer
                  `}
                  style={{
                    width: isElevated ? '96px' : '64px',
                    height: isElevated ? '128px' : '88px',
                    transform: isElevated ? 'translateY(-32px)' : 'translateY(0)',
                  }}
                  onMouseEnter={() => {
                    if (clickedCardIndex === null) {
                      setHoveredCardIndex(index);
                    }
                  }}
                  onMouseLeave={() => {
                    if (clickedCardIndex !== index) {
                      setHoveredCardIndex(null);
                    }
                  }}
                  onClick={() => {
                    // Toggle clicked state - if same card clicked again, deselect it
                    if (clickedCardIndex === index) {
                      setClickedCardIndex(null);
                      setHoveredCardIndex(null);
                    } else {
                      setClickedCardIndex(index);
                      setHoveredCardIndex(null);
                    }
                    onCardClick?.(cardId, instanceKey);
                  }}
                >
                  <div
                    className={`
                      w-full h-full
                      transition-all duration-300 ease-out
                      ${isElevated ? 'shadow-2xl' : 'shadow-md'}
                      ${isSelected ? 'ring-2 ring-blue-500 ring-offset-2' : ''}
                    `}
                  >
                    <GameCard
                      cardId={cardId}
                      card={cards?.get(cardId)}
                      isSelectable={!!onCardClick}
                      isSelected={isSelected}
                      onDoubleClick={() => onCardDoubleClick?.(cardId)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Normal mode - cards fit in available width
  return (
    <div className="relative">
      {!isOpponent && (
        <button
          onClick={handleSortClick}
          className={`
            absolute top-0 right-0 z-20
            p-1.5 rounded-md
            transition-colors duration-200
            ${isSorted 
              ? 'bg-blue-500 text-white hover:bg-blue-600' 
              : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            }
            shadow-sm
          `}
          title={isSorted ? 'Disable sorting' : 'Sort cards by name'}
          aria-label={isSorted ? 'Disable sorting' : 'Sort cards by name'}
        >
          <BarsArrowUpIcon className="w-4 h-4" />
        </button>
      )}
      <div ref={containerRef} className="overflow-x-auto pb-2">
        <div className="flex gap-3 min-w-max px-2 justify-center mx-auto">
          {displayCardIds.map((cardId, index) => {
            const instanceKey = `hand-${index}-${cardId}`;
            const isSelected = selectedCardInstance === instanceKey;

            return (
              <div
                key={`${cardId}-${index}`}
                className="w-20 h-28 flex-shrink-0"
                onClick={!isOpponent ? () => onCardClick?.(cardId, instanceKey) : undefined}
              >
                <GameCard
                  cardId={cardId}
                  card={cards?.get(cardId)}
                  isFaceDown={isOpponent}
                  isSelectable={!isOpponent && !!onCardClick}
                  isSelected={isSelected}
                  onDoubleClick={cardId ? () => onCardDoubleClick?.(cardId) : undefined}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Hand;

