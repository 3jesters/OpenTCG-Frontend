/**
 * OpenTCG Frontend - Deck Cards Selection Modal
 * Modal for selecting cards from deck with search/browse functionality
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

interface DeckCardsSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  deckCards?: string[]; // Card IDs in deck (if available from API)
  onSelect: (cardId: string) => void;
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
  title?: string;
  description?: string;
  allowMultiple?: boolean;
  maxSelections?: number;
  cardTypeFilter?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
}

export const DeckCardsSelectionModal: React.FC<
  DeckCardsSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  deckCards = [],
  onSelect,
  onClose,
  onCardDoubleClick,
  title = 'Select Card from Deck',
  description = 'Choose a card from your deck',
  allowMultiple = false,
  maxSelections = 1,
  cardTypeFilter,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 20;

  // Determine if we're targeting the current player or opponent
  const isTargetingCurrentPlayer = currentPlayerIdentifier ? targetPlayer === currentPlayerIdentifier : false;
  
  const cardsToUse = isTargetingCurrentPlayer ? playerCards : opponentCards;
  const deckCount = isTargetingCurrentPlayer
    ? playerState?.deckCount || 0
    : opponentState?.deckCount || 0;

  // If deckCards is provided, use it; otherwise show message that cards aren't available
  const availableCards = useMemo(() => {
    return deckCards.length > 0 ? deckCards : [];
  }, [deckCards]);

  // Filter cards by cardType if specified
  const filteredCards = useMemo(() => {
    let filtered = availableCards;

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

    // Filter by search query
    if (searchQuery.trim()) {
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
  }, [availableCards, cardTypeFilter, searchQuery, cardsToUse]);

  // Pagination
  const totalPages = Math.ceil(filteredCards.length / cardsPerPage);
  const startIndex = (currentPage - 1) * cardsPerPage;
  const endIndex = startIndex + cardsPerPage;
  const paginatedCards = filteredCards.slice(startIndex, endIndex);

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
      if (onClose) {
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-5xl w-full mx-4 max-h-[90vh] overflow-y-auto">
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

        {deckCount === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Deck is empty
          </div>
        ) : availableCards.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Deck has {deckCount} card(s), but card details are not available.
            Please contact support if you need to select from deck.
          </div>
        ) : (
          <>
            {/* Search bar */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search cards..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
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
                  {paginatedCards.map((cardId) => {
                    const card = cardsToUse?.get(cardId);
                    const selected = selectedCards.has(cardId);

                    return (
                      <button
                        key={cardId}
                        onClick={() => handleCardClick(cardId)}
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

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                )}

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

export default DeckCardsSelectionModal;
