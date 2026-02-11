/**
 * OpenTCG Frontend - Deck Detail Page
 * Displays deck information and list of cards with quantities
 */

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDeck, useDeckCards } from '../../application/hooks';
import { ROUTES } from '../../../../shared/constants';
import { canonicalCardIdForUrl } from '../../../../shared/utils';

export const DeckDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: deck, isLoading: deckLoading, isError: deckIsError, error: deckError } = useDeck(id || '');
  const { data: cards, isLoading: cardsLoading, isError: cardsIsError, error: cardsError } = useDeckCards(id || '');

  /**
   * Parse cardId to extract card name
   * Format: {author}-{setName}-v{version}-{cardName}--{cardNumber}
   * Example: pokemon-base-set-v1.0-pikachu--60
   */
  const parseCardName = (cardId: string): string => {
    // Find the version marker
    const versionMatch = cardId.match(/-v(\d+\.\d+)/);
    if (!versionMatch) return cardId;

    const versionIndex = cardId.indexOf(`-v${versionMatch[1]}`);
    
    // Extract card name part (between version and --)
    const cardNamePart = cardId.substring(versionIndex + versionMatch[0].length + 1);
    const lastDoubleDash = cardNamePart.lastIndexOf('--');
    
    if (lastDoubleDash !== -1) {
      const cardName = cardNamePart.substring(0, lastDoubleDash);
      // Convert kebab-case to Title Case
      return cardName
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
    }
    
    return cardId;
  };

  const handleCardClick = (cardId: string) => {
    navigate(ROUTES.CARD_DETAIL(canonicalCardIdForUrl(cardId)));
  };

  // Loading state
  if (deckLoading || cardsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (deckIsError || cardsIsError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start">
              <svg
                className="w-6 h-6 text-red-600 mt-0.5 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Error Loading Deck</h3>
                <p className="text-red-700 text-sm">
                  {deckError?.message || cardsError?.message || 'Failed to load deck information.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!deck || !cards) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>

          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Deck Not Found</h3>
            <p className="text-gray-600">The requested deck does not exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const getValidationColorClasses = () => {
    switch (deck.getValidationStatusColor()) {
      case 'green':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'red':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {/* Deck Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{deck.name}</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getValidationColorClasses()}`}
                >
                  {deck.getValidationStatusDisplay()}
                </span>
                <span className="text-sm text-gray-600">
                  Created by: <span className="font-medium">{deck.createdBy}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Deck Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Cards</p>
              <p className="text-2xl font-bold text-gray-900">{deck.totalCards}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Unique Cards</p>
              <p className="text-2xl font-bold text-gray-900">{deck.getUniqueCardCount()}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Last Updated</p>
              <p className="text-base font-medium text-gray-900">{deck.getFormattedUpdatedDate()}</p>
            </div>
          </div>
        </div>

        {/* Cards List */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Cards ({cards.length})
          </h2>

          {cards.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <svg
                className="w-16 h-16 text-gray-400 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
              <p>This deck has no cards yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cards.map((card, index) => (
                <div
                  key={`${card.cardId}-${index}`}
                  onClick={() => handleCardClick(card.cardId)}
                  className="flex items-center justify-between p-4 bg-gray-50 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-all group"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick(card.cardId);
                    }
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                      {parseCardName(card.cardId)}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                      <span className="font-medium">{card.setName}</span>
                      <span>•</span>
                      <span className="text-xs text-gray-500 font-mono">{card.cardId}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <div className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-300 rounded-md">
                      <svg
                        className="w-4 h-4 text-gray-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 6h16M4 12h16M4 18h16"
                        />
                      </svg>
                      <span className="text-sm font-bold text-gray-900">{card.quantity}</span>
                    </div>
                    <svg
                      className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeckDetailPage;

