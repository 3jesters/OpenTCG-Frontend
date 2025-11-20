/**
 * OpenTCG Frontend - Deck Card Component
 * Displays deck summary in list view
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Deck as DeckEntity } from '../../../domain/entities/Deck';
import { ROUTES } from '../../../../../shared/constants';

interface DeckCardProps {
  deck: DeckEntity;
  onValidate?: (deckId: string) => void;
  onDelete?: (deckId: string) => void;
  tournamentId?: string;
}

export const DeckCard: React.FC<DeckCardProps> = ({ 
  deck, 
  onValidate, 
  onDelete,
  tournamentId 
}) => {
  const navigate = useNavigate();

  const handleCardClick = () => {
    navigate(ROUTES.DECK_DETAIL(deck.id));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCardClick();
    }
  };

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
    <div
      className="bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all p-6 cursor-pointer"
      onClick={handleCardClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1">
          {deck.name}
        </h3>
        <span
          className={`ml-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getValidationColorClasses()} whitespace-nowrap`}
        >
          {deck.getValidationStatusDisplay()}
        </span>
      </div>

      {/* Deck Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <svg
            className="w-4 h-4 mr-2 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>Created by: <span className="font-medium">{deck.createdBy}</span></span>
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <svg
            className="w-4 h-4 mr-2 flex-shrink-0"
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
          <span>
            {deck.totalCards} cards ({deck.getUniqueCardCount()} unique)
          </span>
        </div>

        <div className="flex items-center text-sm text-gray-600">
          <svg
            className="w-4 h-4 mr-2 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span>Updated: {deck.getFormattedUpdatedDate()}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
        {onValidate && tournamentId && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onValidate(deck.id);
            }}
            className="flex-1 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
          >
            Validate
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm(`Are you sure you want to delete "${deck.name}"?`)) {
                onDelete(deck.id);
              }
            }}
            className="px-3 py-1.5 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default DeckCard;

