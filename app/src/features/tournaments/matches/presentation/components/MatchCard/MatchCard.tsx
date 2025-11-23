/**
 * OpenTCG Frontend - Match Card Component
 * Displays match summary in list view
 */

import React from 'react';
import { Match } from '../../../domain/entities/Match';
import { MatchState } from '../../../domain/types/match.types';

interface MatchCardProps {
  match: Match;
  onJoin?: (matchId: string) => void;
  tournamentId?: string;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onJoin,
  tournamentId,
}) => {
  const getStateBadgeColor = () => {
    switch (match.state) {
      case MatchState.WAITING_FOR_PLAYERS:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case MatchState.DECK_VALIDATION:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case MatchState.PRE_GAME_SETUP:
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case MatchState.PLAYER_TURN:
      case MatchState.BETWEEN_TURNS:
      case MatchState.INITIAL_SETUP:
        return 'bg-green-100 text-green-800 border-green-200';
      case MatchState.MATCH_ENDED:
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case MatchState.CANCELLED:
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStateDisplay = () => {
    switch (match.state) {
      case MatchState.WAITING_FOR_PLAYERS:
        return 'Waiting for Players';
      case MatchState.DECK_VALIDATION:
        return 'Validating Decks';
      case MatchState.PRE_GAME_SETUP:
        return 'Pre-Game Setup';
      case MatchState.INITIAL_SETUP:
        return 'Initial Setup';
      case MatchState.PLAYER_TURN:
        return 'Player Turn';
      case MatchState.BETWEEN_TURNS:
        return 'Between Turns';
      case MatchState.MATCH_ENDED:
        return 'Match Ended';
      case MatchState.CANCELLED:
        return 'Cancelled';
      default:
        return match.state;
    }
  };

  const truncateId = (id: string) => {
    return `${id.substring(0, 8)}...`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Match {truncateId(match.id)}
          </h3>
          <p className="text-sm text-gray-500">
            Tournament: {match.tournamentId}
          </p>
        </div>
        <span
          className={`ml-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStateBadgeColor()} whitespace-nowrap`}
        >
          {getStateDisplay()}
        </span>
      </div>

      {/* Match Info */}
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
          <span>
            Player 1:{' '}
            <span className="font-medium">
              {match.player1Id || 'Not assigned'}
            </span>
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
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>
            Player 2:{' '}
            <span className="font-medium">
              {match.player2Id || 'Waiting...'}
            </span>
          </span>
        </div>

        {match.startedAt && (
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
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>
              Started:{' '}
              {new Date(match.startedAt).toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
        {match.canJoin() && onJoin && (
          <button
            onClick={() => onJoin(match.id)}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
          >
            Join Match
          </button>
        )}
        {match.hasBothPlayers() && (
          <div className="flex-1 px-4 py-2 text-sm font-medium text-center text-gray-600 bg-gray-50 border border-gray-200 rounded-md">
            Match Ready
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchCard;

