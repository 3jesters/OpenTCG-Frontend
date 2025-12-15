/**
 * OpenTCG Frontend - Waiting For Players State Component
 * Displays loading state while waiting for players to join
 */

import React, { useState } from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';
import { useCancelMatch } from '../../../application/hooks';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../../../../shared/constants';
import { useAuth } from '../../../../../auth/application/hooks';

interface WaitingForPlayersStateProps {
  matchState: MatchStateResponse;
  tournamentId?: string | null;
}

export const WaitingForPlayersState: React.FC<WaitingForPlayersStateProps> = ({
  matchState,
  tournamentId,
}) => {
  const navigate = useNavigate();
  const { username } = useAuth();
  const cancelMatch = useCancelMatch();
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelMatch = async () => {
    if (!username || !matchState.matchId) return;

    if (window.confirm('Are you sure you want to cancel this match? This action cannot be undone.')) {
      setIsCancelling(true);
      try {
        await cancelMatch.mutateAsync({
          matchId: matchState.matchId,
          playerId: username,
          tournamentId: tournamentId || undefined,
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

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8">
      <div className="text-center max-w-md">
        <div className="text-6xl mb-4 animate-pulse">⏳</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Waiting for Players
        </h2>
        <p className="text-gray-600 mb-4">
          Waiting for another player to join the match...
        </p>
        <div className="mt-8 mb-6">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        {username && (
          <button
            onClick={handleCancelMatch}
            disabled={isCancelling}
            className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCancelling ? 'Cancelling...' : 'Cancel Match'}
          </button>
        )}
      </div>
    </div>
  );
};

export default WaitingForPlayersState;

