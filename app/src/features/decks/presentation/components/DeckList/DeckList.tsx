/**
 * OpenTCG Frontend - Deck List Component
 * Displays a list of decks
 */

import React from 'react';
import { Deck as DeckEntity } from '../../../domain/entities/Deck';
import { DeckCard } from '../DeckCard';

interface DeckListProps {
  decks: DeckEntity[];
  isLoading?: boolean;
  onValidate?: (deckId: string) => void;
  onDelete?: (deckId: string) => void;
  tournamentId?: string;
}

export const DeckList: React.FC<DeckListProps> = ({
  decks,
  isLoading = false,
  onValidate,
  onDelete,
  tournamentId,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-64 bg-gray-100 rounded-lg animate-pulse"></div>
        ))}
      </div>
    );
  }

  if (decks.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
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
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Decks Found</h3>
        <p className="text-gray-600">
          {tournamentId 
            ? 'No decks have been created for this tournament yet.'
            : 'No decks found. Create your first deck to get started.'}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {decks.map((deck) => (
        <DeckCard
          key={deck.id}
          deck={deck}
          onValidate={onValidate}
          onDelete={onDelete}
          tournamentId={tournamentId}
        />
      ))}
    </div>
  );
};

export default DeckList;

