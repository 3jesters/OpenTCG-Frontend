/**
 * OpenTCG Frontend - Match List Component
 * Displays a list of matches
 */

import React from 'react';
import { Match } from '../../../domain/entities/Match';
import { MatchCard } from '../MatchCard';

interface MatchListProps {
  matches: Match[];
  isLoading?: boolean;
  onJoin?: (matchId: string) => void;
  tournamentId?: string;
  emptyTitle?: string;
  emptyMessage?: string;
}

export const MatchList: React.FC<MatchListProps> = ({
  matches,
  isLoading = false,
  onJoin,
  tournamentId,
  emptyTitle = 'No Open Matches',
  emptyMessage,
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

  if (matches.length === 0) {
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
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{emptyTitle}</h3>
        <p className="text-gray-600">
          {emptyMessage ||
            (tournamentId
              ? 'No matches are waiting for players in this tournament.'
              : 'No open matches found. Create a match to get started.')}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {matches.map((match) => (
        <MatchCard
          key={match.id}
          match={match}
          onJoin={onJoin}
          tournamentId={tournamentId}
        />
      ))}
    </div>
  );
};

export default MatchList;

