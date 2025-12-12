/**
 * OpenTCG Frontend - Hand Cards Selection Modal
 * Modal for selecting cards from hand (player or opponent)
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

interface HandCardsSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onSelect: (cardId: string) => void;
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
  title?: string;
  description?: string;
  allowMultiple?: boolean;
  maxSelections?: number;
  cardTypeFilter?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
  excludeCardId?: string; // Card ID to exclude from selection (e.g., the trainer card that triggered this modal)
}

export const HandCardsSelectionModal: React.FC<
  HandCardsSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  onSelect,
  onClose,
  onCardDoubleClick,
  title = 'Select Card from Hand',
  description = 'Choose a card from hand',
  allowMultiple = false,
  maxSelections = 1,
  cardTypeFilter,
  excludeCardId,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');

  // Determine if we're targeting the current player or opponent
  const isPlayerHand = currentPlayerIdentifier ? targetPlayer === currentPlayerIdentifier : false;
  const cardsToUse = isPlayerHand ? playerCards : opponentCards;
  
  const handCards = useMemo(() => {
    let cards = isPlayerHand
      ? playerState?.hand || []
      : opponentState?.revealedHand || [];
    
    // Exclude the trainer card that triggered this modal (only the first occurrence)
    if (excludeCardId) {
      const excludeIndex = cards.findIndex(cardId => cardId === excludeCardId);
      if (excludeIndex !== -1) {
        cards = [...cards.slice(0, excludeIndex), ...cards.slice(excludeIndex + 1)];
      }
    }
    
    return cards;
  }, [isPlayerHand, playerState?.hand, opponentState?.revealedHand, excludeCardId]);

  const handCount = isPlayerHand
    ? playerState?.handCount || 0
    : opponentState?.handCount || 0;

  // For opponent hand, if not revealed, show placeholders
  const isOpponentHandHidden =
    !isPlayerHand && (!opponentState?.revealedHand || opponentState.revealedHand.length === 0);

  // Filter cards by cardType if specified
  const filteredCards = useMemo(() => {
    let filtered = handCards;

    if (cardTypeFilter && cardTypeFilter !== 'Any') {
      filtered = filtered.filter((cardId) => {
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

    // Filter by search query (only for visible cards)
    if (searchQuery.trim() && !isOpponentHandHidden) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((cardId) => {
        const card = cardsToUse?.get(cardId);
        if (!card) return false;
        return (
          card.name.toLowerCase().includes(query) ||
          card.cardId.toLowerCase().includes(query)
        );
      });
    }

    return filtered;
  }, [handCards, cardTypeFilter, searchQuery, cardsToUse, isOpponentHandHidden]);

  if (!isOpen || !currentPlayerIdentifier) {
    return null;
  }

  const handleCardClick = (cardId: string) => {
    if (allowMultiple) {
      const newSelection = new Set(selectedCards);
      if (newSelection.has(cardId)) {
        newSelection.delete(cardId);
      } else {
        if (newSelection.size < maxSelections) {
          newSelection.add(cardId);
        }
      }
      setSelectedCards(newSelection);
    } else {
      onSelect(cardId);
      // Don't auto-close for single selections - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
  };

  const handlePlaceholderClick = (index: number) => {
    // For hidden opponent hand, select by position index
    // We'll use a special format: "hand-position-{index}"
    const placeholderId = `hand-position-${index}`;
    if (allowMultiple) {
      const newSelection = new Set(selectedCards);
      if (newSelection.has(placeholderId)) {
        newSelection.delete(placeholderId);
      } else {
        if (newSelection.size < maxSelections) {
          newSelection.add(placeholderId);
        }
      }
      setSelectedCards(newSelection);
    } else {
      onSelect(placeholderId);
      if (onClose) {
        onClose();
      }
    }
  };

  const handleConfirm = () => {
    if (selectedCards.size > 0) {
      selectedCards.forEach((cardId) => {
        onSelect(cardId);
      });
      // Don't auto-close - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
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

        {handCount === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Hand is empty
          </div>
        ) : isOpponentHandHidden ? (
          <>
            <div className="mb-4 text-sm text-gray-600">
              Opponent's hand is hidden. Select cards by position.
            </div>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
              {Array.from({ length: handCount }, (_, index) => {
                const placeholderId = `hand-position-${index}`;
                const selected = selectedCards.has(placeholderId);

                return (
                  <button
                    key={index}
                    onClick={() => handlePlaceholderClick(index)}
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
                      selectedCards.size >= maxSelections
                    }
                  >
                    <div className="w-24 h-32 mb-2">
                      <GameCard
                        cardId=""
                        card={undefined}
                        isFaceDown={true}
                      />
                    </div>
                    <div className="text-xs text-center text-gray-600">
                      Card {index + 1}
                    </div>
                  </button>
                );
              })}
            </div>
            {allowMultiple && (
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Selected: {selectedCards.size} / {maxSelections}
                </div>
                <button
                  onClick={handleConfirm}
                  disabled={selectedCards.size === 0}
                  className={`
                    px-6 py-2 rounded-lg font-medium transition-colors
                    ${
                      selectedCards.size > 0
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  Confirm Selection
                </button>
              </div>
            )}
          </>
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
                Filter: {cardTypeFilter} ({filteredCards.length} cards)
              </div>
            )}

            {filteredCards.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No cards found matching your criteria
              </div>
            ) : (
              <>
                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
                  {filteredCards.map((cardId) => {
                    const card = cardsToUse?.get(cardId);
                    const selected = selectedCards.has(cardId);
                    // Check if this card should be excluded (shouldn't happen if filtering works, but double-check)
                    const isExcluded = excludeCardId && cardId === excludeCardId;

                    return (
                      <button
                        key={cardId}
                        onClick={() => handleCardClick(cardId)}
                        disabled={isExcluded || (allowMultiple && !selected && selectedCards.size >= maxSelections)}
                        className={`
                          flex flex-col items-center p-3 border-2 rounded-lg transition-all
                          ${
                            isExcluded
                              ? 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                              : selected
                              ? 'border-blue-500 bg-blue-50 scale-105'
                              : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                          }
                        `}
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
                      Selected: {selectedCards.size} / {maxSelections}
                    </div>
                    <button
                      onClick={handleConfirm}
                      disabled={selectedCards.size === 0}
                      className={`
                        px-6 py-2 rounded-lg font-medium transition-colors
                        ${
                          selectedCards.size > 0
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }
                      `}
                    >
                      Confirm Selection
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

export default HandCardsSelectionModal;
