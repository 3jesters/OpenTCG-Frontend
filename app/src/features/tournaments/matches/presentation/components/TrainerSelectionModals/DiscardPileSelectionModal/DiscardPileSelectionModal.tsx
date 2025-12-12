/**
 * OpenTCG Frontend - Discard Pile Selection Modal
 * Modal for selecting cards from discard pile
 */

import React, { useState, useMemo } from 'react';
import {
  PlayerState,
  OpponentState,
  PlayerIdentifier,
} from '../../../../domain/types/match.types';
import { CardSummary, CardType } from '../../../../../../../types';
import { GameCard } from '../../GameCard';
import { useMatchContext } from '../../../../application/state/MatchContext';

interface DiscardPileSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  discardPileCards?: string[]; // Card IDs in discard pile (if available from API)
  onSelect: (cardId: string | string[]) => void; // Accept single cardId or array for multiple selections
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking a card to show details
  title?: string;
  description?: string;
  allowMultiple?: boolean;
  maxSelections?: number;
  cardTypeFilter?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
}

export const DiscardPileSelectionModal: React.FC<
  DiscardPileSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  discardPileCards = [],
  onSelect,
  onClose,
  onCardDoubleClick,
  title = 'Select Card from Discard Pile',
  description = 'Choose a card from the discard pile',
  allowMultiple = false,
  maxSelections = 1,
  cardTypeFilter,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set()); // Track by index, not cardId
  const [searchQuery, setSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false); // Prevent double submission

  // Determine if we're targeting the current player or opponent
  const isTargetingCurrentPlayer = currentPlayerIdentifier ? targetPlayer === currentPlayerIdentifier : false;
  
  const cardsToUse = isTargetingCurrentPlayer ? playerCards : opponentCards;
  const discardCount = isTargetingCurrentPlayer
    ? playerState?.discardCount || 0
    : opponentState?.discardCount || 0;

  // If discardPileCards is provided, use it; otherwise show message that cards aren't available
  const availableCards = useMemo(() => {
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.log('[DiscardPileSelectionModal] discardPileCards:', discardPileCards, 'discardCount:', discardCount);
    }
    return discardPileCards && discardPileCards.length > 0 ? discardPileCards : [];
  }, [discardPileCards, discardCount]);

  // Filter cards by cardType if specified
  // Return array of { cardId, index } pairs to track individual instances
  const filteredCardsWithIndices = useMemo(() => {
    let filtered = availableCards.map((cardId, index) => ({ cardId, index }));

    if (cardTypeFilter && cardTypeFilter !== 'Any') {
      filtered = filtered.filter(({ cardId }) => {
        const card = cardsToUse?.get(cardId);
        if (!card) return false;

        // Map filter types to CardType enum
        switch (cardTypeFilter) {
          case 'ENERGY':
          case 'Energy':
            return card.cardType === CardType.ENERGY;
          case 'POKEMON':
          case 'Basic Pokemon':
            return card.cardType === CardType.POKEMON;
          case 'Trainer':
            return card.cardType === CardType.TRAINER;
          default:
            return true;
        }
      });
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(({ cardId }) => {
        const card = cardsToUse?.get(cardId);
        if (!card) return false;
        return (
          card.name.toLowerCase().includes(query) ||
          card.cardId.toLowerCase().includes(query)
        );
      });
    }

    return filtered;
  }, [availableCards, cardTypeFilter, searchQuery, cardsToUse]);

  if (!isOpen || !currentPlayerIdentifier) {
    return null;
  }

  const handleCardClick = (cardId: string, index: number) => {
    if (allowMultiple) {
      const newSelection = new Set(selectedIndices);
      if (newSelection.has(index)) {
        newSelection.delete(index);
      } else {
        if (newSelection.size < maxSelections) {
          newSelection.add(index);
        }
      }
      setSelectedIndices(newSelection);
    } else {
      // For single selection, pass the cardId to onSelect
      onSelect(cardId);
      // Don't auto-close - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
  };

  const handleConfirm = () => {
    // Prevent double submission
    if (isSubmitting || selectedIndices.size === 0) {
      return;
    }
    
    setIsSubmitting(true);
    
    // Convert selected indices back to cardIds and pass as array
    // Preserve order and allow duplicates (same cardId can appear multiple times)
    const selectedCardIds = Array.from(selectedIndices)
      .sort((a, b) => a - b) // Sort by index to maintain order
      .map((index) => availableCards[index])
      .filter((cardId): cardId is string => !!cardId);
    
    if (selectedCardIds.length > 0) {
      // Pass all selected cards in a single call (array for multiple, string for single)
      // This ensures handleSelectionComplete is only called once
      if (selectedCardIds.length === 1 && selectedCardIds[0]) {
        onSelect(selectedCardIds[0]);
      } else {
        // For multiple selections, pass as array
        onSelect(selectedCardIds);
      }
    }
    // Don't auto-close - let the router handle the transition to next modal
    // The router will move to the next selection automatically
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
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

        <p className="text-gray-600 mb-4">{description}</p>

        {discardCount === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Discard pile is empty
          </div>
        ) : availableCards.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Discard pile has {discardCount} card(s), but card details are not available.
            Please contact support if you need to select from discard pile.
          </div>
        ) : (
          <>
            {/* Search bar */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {cardTypeFilter && (
              <div className="mb-4 text-sm text-gray-600">
                Filter: {cardTypeFilter}
              </div>
            )}

            {filteredCardsWithIndices.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No cards found matching your criteria
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
                  {filteredCardsWithIndices.map(({ cardId, index }) => {
                    // Try to get card from cardsToUse first, then fallback to both maps
                    let card = cardsToUse?.get(cardId);
                    if (!card) {
                      // Fallback: try both playerCards and opponentCards
                      card = playerCards?.get(cardId) || opponentCards?.get(cardId);
                      if (process.env.NODE_ENV === 'development' && !card) {
                        // eslint-disable-next-line no-console
                        console.warn('[DiscardPileSelectionModal] Card not found in any map:', cardId, {
                          playerCardsKeys: Array.from(playerCards?.keys() || []).slice(0, 5),
                          opponentCardsKeys: Array.from(opponentCards?.keys() || []).slice(0, 5),
                        });
                      }
                    }
                    const selected = selectedIndices.has(index);

                    return (
                      <button
                        key={`${cardId}-${index}`}
                        onClick={() => handleCardClick(cardId, index)}
                        className={`
                          flex flex-col items-center p-3 border-2 rounded-lg transition-all
                          ${
                            selected
                              ? 'border-blue-500 bg-blue-50 scale-105'
                              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                          }
                        `}
                        disabled={
                          allowMultiple &&
                          !selected &&
                          selectedIndices.size >= maxSelections
                        }
                      >
                        <div className="w-24 h-32 mb-2">
                          <GameCard
                            cardId={cardId}
                            card={card}
                            isFaceDown={false}
                            onDoubleClick={onCardDoubleClick ? () => onCardDoubleClick(cardId) : undefined}
                          />
                        </div>
                        {card && (
                          <div className="text-xs text-center text-gray-700 font-semibold truncate w-full">
                            {card.name}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {allowMultiple && (
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-gray-600">
                      Selected: {selectedIndices.size} / {maxSelections}
                    </div>
                    <button
                      onClick={handleConfirm}
                      disabled={selectedIndices.size === 0 || isSubmitting}
                      className={`
                        px-6 py-2 rounded-lg font-medium transition-colors
                        ${
                          selectedIndices.size > 0 && !isSubmitting
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }
                      `}
                    >
                      {isSubmitting ? 'Submitting...' : 'Confirm Selection'}
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DiscardPileSelectionModal;
