/**
 * OpenTCG Frontend - Match Card Component
 * Displays match summary in list view
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Match } from '../../../domain/entities/Match';
import { MatchState } from '../../../domain/types/match.types';
import { ROUTES } from '../../../../../../shared/constants';
import { useAuth } from '../../../../../auth/application/hooks';
import { useCancelMatch } from '../../../application/hooks';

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
  const navigate = useNavigate();
  const { username } = useAuth();
  const cancelMatch = useCancelMatch();
  const [isCancelling, setIsCancelling] = useState(false);

  const isRunningMatch = 
    match.state === MatchState.DECK_VALIDATION ||
    match.state === MatchState.MATCH_APPROVAL ||
    match.state === MatchState.PRE_GAME_SETUP ||
    match.state === MatchState.INITIAL_SETUP ||
    match.state === MatchState.PLAYER_TURN ||
    match.state === MatchState.BETWEEN_TURNS;

  // Check if current user is in the match
  const isUserInMatch = username ? match.isPlayerInMatch(username) : false;
  
  // Check if match can be joined (and user is not already in it)
  const canJoinMatch = match.canJoin() && onJoin && !isUserInMatch;

  const handleCardClick = () => {
    // Only navigate if:
    // 1. User is already in the match, OR
    // 2. It's a running match (user can view even if not in it)
    // Don't navigate if there's a join button (let the button handle it)
    if (canJoinMatch) {
      // Don't navigate - let the join button handle it
      return;
    }
    
    // Navigate to match page without playerId in URL (will use auth context)
    navigate(ROUTES.MATCH(match.id));
  };

  const handleViewMatch = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    handleCardClick();
  };

  const handleJoinMatch = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (onJoin) {
      onJoin(match.id);
    }
  };

  const handleCancelMatch = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    if (!username) return;

    if (window.confirm('Are you sure you want to cancel this match? This action cannot be undone.')) {
      setIsCancelling(true);
      try {
        await cancelMatch.mutateAsync({
          matchId: match.id,
          playerId: username,
          tournamentId,
        });
        // Navigate to tournament page after successful cancellation
        if (tournamentId) {
          navigate(ROUTES.TOURNAMENT_DETAIL(tournamentId));
        } else {
          navigate(ROUTES.TOURNAMENTS);
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          // eslint-disable-next-line no-console
          console.error('Failed to cancel match:', error);
        }
        alert('Failed to cancel match. Please try again.');
      } finally {
        setIsCancelling(false);
      }
    }
  };
  const getStateBadgeColor = () => {
    switch (match.state) {
      case MatchState.WAITING_FOR_PLAYERS:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case MatchState.DECK_VALIDATION:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case MatchState.MATCH_APPROVAL:
        return 'bg-orange-100 text-orange-800 border-orange-200';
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
      case MatchState.MATCH_APPROVAL:
        return 'Match Approval';
      case MatchState.PRE_GAME_SETUP:
        return 'Pre-Game Setup';
      case MatchState.DRAWING_CARDS:
        return 'Drawing Cards';
      case MatchState.SET_PRIZE_CARDS:
        return 'Setting Prizes';
      case MatchState.SELECT_ACTIVE_POKEMON:
        return 'Select Active';
      case MatchState.SELECT_BENCH_POKEMON:
        return 'Select Bench';
      case MatchState.FIRST_PLAYER_SELECTION:
        return 'First Player';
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

  // Only make card clickable if user can view it (not if there's a join button)
  const isCardClickable = !canJoinMatch && (isUserInMatch || isRunningMatch);

  return (
    <div 
      className={`bg-white rounded-lg border border-gray-200 transition-all p-6 ${
        isCardClickable 
          ? 'hover:border-blue-400 hover:shadow-md cursor-pointer' 
          : 'cursor-default'
      }`}
      onClick={isCardClickable ? handleCardClick : undefined}
      role={isCardClickable ? 'button' : undefined}
      tabIndex={isCardClickable ? 0 : undefined}
      onKeyDown={isCardClickable ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      } : undefined}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3 gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            Match {truncateId(match.id)}
          </h3>
          <p className="text-sm text-gray-500">
            Tournament: {match.tournamentId}
          </p>
        </div>
        <span
          className={`flex-shrink-0 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStateBadgeColor()} whitespace-nowrap`}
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
          <span className="flex items-center gap-2">
            Player 1:{' '}
            <span className="font-medium">
              {match.player1Id || 'Not assigned'}
            </span>
            {match.player1Type === 'AI' && (
              <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                AI
              </span>
            )}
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
          <span className="flex items-center gap-2">
            Player 2:{' '}
            <span className="font-medium">
              {match.player2Id || 'Waiting...'}
            </span>
            {match.player2Type === 'AI' && (
              <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                AI
              </span>
            )}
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
      <div className="flex items-center gap-2 pt-3 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
        {match.state === MatchState.WAITING_FOR_PLAYERS && isUserInMatch ? (
          <>
            <div className="flex-1 px-4 py-2 text-sm font-medium text-center text-gray-600 bg-gray-50 border border-gray-200 rounded-md">
              Waiting for Players
            </div>
            <button
              onClick={handleCancelMatch}
              disabled={isCancelling}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCancelling ? 'Cancelling...' : 'Cancel'}
            </button>
          </>
        ) : match.state === MatchState.WAITING_FOR_PLAYERS && canJoinMatch ? (
          <button
            onClick={handleJoinMatch}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
          >
            Join Match
          </button>
        ) : isRunningMatch ? (
          <button
            onClick={handleViewMatch}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md hover:bg-green-700 transition-colors"
          >
            View Match
          </button>
        ) : canJoinMatch ? (
          <button
            onClick={handleJoinMatch}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
          >
            Join Match
          </button>
        ) : match.hasBothPlayers() ? (
          <div className="flex-1 px-4 py-2 text-sm font-medium text-center text-gray-600 bg-gray-50 border border-gray-200 rounded-md">
            Match Ready
          </div>
        ) : (
          <div className="flex-1 px-4 py-2 text-sm font-medium text-center text-blue-600 bg-blue-50 border border-blue-200 rounded-md">
            {isUserInMatch ? 'Click to View' : 'Not Available'}
          </div>
        )}
      </div>
    </div>
  );
};

export default MatchCard;

