/**
 * OpenTCG Frontend - Cancelled State Component
 * Displays cancellation message and reason
 */

import React from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';

interface CancelledStateProps {
  matchState: MatchStateResponse;
}

export const CancelledState: React.FC<CancelledStateProps> = ({
  matchState: _matchState,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4">❌</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Match Cancelled
        </h2>
        <p className="text-gray-600 mb-4">
          This match has been cancelled.
        </p>
        <div className="mt-8">
          <a
            href="/matches"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Return to Matches
          </a>
        </div>
      </div>
    </div>
  );
};

export default CancelledState;

