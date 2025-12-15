/**
 * OpenTCG Frontend - Join Match Modal Component
 * Modal for joining an existing match
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useJoinMatch } from '../../../application/hooks';
import { useDecks } from '../../../../../decks/application/hooks';
import { Deck as DeckEntity } from '../../../../../decks/domain/entities/Deck';
import { useAuth } from '../../../../../auth/application/hooks';
import { ErrorWithMessage } from '../../../../../../shared/types/common.types';
import { ROUTES } from '../../../../../../shared/constants';

interface JoinMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  matchId: string;
  tournamentId: string;
}

export const JoinMatchModal: React.FC<JoinMatchModalProps> = ({
  isOpen,
  onClose,
  matchId,
  tournamentId,
}) => {
  const navigate = useNavigate();
  const [selectedDeckId, setSelectedDeckId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const joinMatch = useJoinMatch();
  const { data: decksData, isLoading: decksLoading } = useDecks(tournamentId);
  const { username, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isAuthenticated || !username) {
      setError('You must be logged in to join a match');
      return;
    }

    if (!selectedDeckId) {
      setError('Please select a deck to join the match');
      return;
    }

    try {
      await joinMatch.mutateAsync({
        matchId,
        playerId: username,
        deckId: selectedDeckId,
      });
      
      setSelectedDeckId('');
      onClose();
      // Navigate to match page after successful join
      navigate(ROUTES.MATCH(matchId));
    } catch (err: unknown) {
      const error = err as ErrorWithMessage;
      setError(error.message || 'Failed to join match');
    }
  };

  const handleClose = () => {
    setSelectedDeckId('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  const decks = decksData?.decks || [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={handleClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Join Match</h2>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            {!isAuthenticated && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-800">
                  You must be logged in to join a match. Please log in first.
                </p>
              </div>
            )}

            {isAuthenticated && username && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  Joining as: <span className="font-semibold">{username}</span>
                </p>
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="deckId" className="block text-sm font-medium text-gray-700 mb-2">
                Select Deck <span className="text-red-500">*</span>
              </label>
              {decksLoading ? (
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                  Loading decks...
                </div>
              ) : decks.length === 0 ? (
                <div className="w-full px-3 py-2 border border-red-300 rounded-md bg-red-50 text-red-800">
                  No decks available. Create a deck first.
                </div>
              ) : (
                <select
                  id="deckId"
                  value={selectedDeckId}
                  onChange={(e) => setSelectedDeckId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={joinMatch.isPending}
                  required
                >
                  <option value="">Select a deck</option>
                  {decks.map((deck: DeckEntity) => (
                    <option key={deck.id} value={deck.id}>
                      {deck.name} {deck.isValid ? '✓' : '(Invalid)'}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                disabled={joinMatch.isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={joinMatch.isPending || !selectedDeckId}
              >
                {joinMatch.isPending ? 'Joining...' : 'Join Match'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default JoinMatchModal;

