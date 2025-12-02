/**
 * OpenTCG Frontend - Deck Validation State Component
 * Displays validation progress and game board preview
 */

import React from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';

interface DeckValidationStateProps {
  matchState: MatchStateResponse;
}

export const DeckValidationState: React.FC<DeckValidationStateProps> = ({
  matchState: _matchState,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4 animate-pulse">🔍</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Validating Decks
        </h2>
        <p className="text-gray-600 mb-4">
          Checking that both players' decks are valid...
        </p>
        <div className="mt-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    </div>
  );
};

export default DeckValidationState;

