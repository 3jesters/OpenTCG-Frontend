/**
 * OpenTCG Frontend - Waiting For Players State Component
 * Displays loading state while waiting for players to join
 */

import React from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';

interface WaitingForPlayersStateProps {
  matchState: MatchStateResponse;
}

export const WaitingForPlayersState: React.FC<WaitingForPlayersStateProps> = ({
  matchState: _matchState,
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-pulse">⏳</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Waiting for Players
        </h2>
        <p className="text-gray-600 mb-4">
          Waiting for another player to join the match...
        </p>
        <div className="mt-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    </div>
  );
};

export default WaitingForPlayersState;

