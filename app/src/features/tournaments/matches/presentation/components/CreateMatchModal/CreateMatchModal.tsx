/**
 * OpenTCG Frontend - Create Match Modal Component
 * Modal for creating new matches
 */

import React, { useState } from 'react';
import { useCreateMatch } from '../../../application/hooks';
import { CreateMatchRequest } from '../../../domain/types/match.types';
import { useDecks } from '../../../../../decks/application/hooks';
import { Deck as DeckEntity } from '../../../../../decks/domain/entities/Deck';

interface CreateMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
  player1Id?: string;
}

export const CreateMatchModal: React.FC<CreateMatchModalProps> = ({
  isOpen,
  onClose,
  tournamentId,
  player1Id,
}) => {
  const [selectedDeckId, setSelectedDeckId] = useState<string>('');
  const [playerIdInput, setPlayerIdInput] = useState<string>(player1Id || '');
  const [error, setError] = useState<string | null>(null);
  const createMatch = useCreateMatch();
  const { data: decksData, isLoading: decksLoading } = useDecks(tournamentId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Player ID is optional, but if provided, validate it
    const finalPlayerId = playerIdInput.trim() || undefined;
    const finalDeckId = selectedDeckId || undefined;

    try {
      const request: CreateMatchRequest = {
        tournamentId,
        player1Id: finalPlayerId,
        player1DeckId: finalDeckId,
      };

      await createMatch.mutateAsync(request);
      
      setSelectedDeckId('');
      setPlayerIdInput(player1Id || '');
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create match');
    }
  };

  const handleClose = () => {
    setSelectedDeckId('');
    setPlayerIdInput(player1Id || '');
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
            <h2 className="text-2xl font-bold text-gray-900">Create New Match</h2>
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
            <div className="mb-4">
              <label htmlFor="tournamentId" className="block text-sm font-medium text-gray-700 mb-2">
                Tournament ID
              </label>
              <input
                type="text"
                id="tournamentId"
                value={tournamentId}
                disabled
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500 cursor-not-allowed"
              />
            </div>

            <div className="mb-4">
              <label htmlFor="playerId" className="block text-sm font-medium text-gray-700 mb-2">
                Player 1 ID <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              <input
                type="text"
                id="playerId"
                value={playerIdInput}
                onChange={(e) => setPlayerIdInput(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter player ID"
                disabled={createMatch.isPending}
              />
            </div>

            <div className="mb-4">
              <label htmlFor="deckId" className="block text-sm font-medium text-gray-700 mb-2">
                Deck <span className="text-gray-500 text-xs">(optional)</span>
              </label>
              {decksLoading ? (
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                  Loading decks...
                </div>
              ) : decks.length === 0 ? (
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                  No decks available. Create a deck first.
                </div>
              ) : (
                <select
                  id="deckId"
                  value={selectedDeckId}
                  onChange={(e) => setSelectedDeckId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  disabled={createMatch.isPending}
                >
                  <option value="">Select a deck (optional)</option>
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
                disabled={createMatch.isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={createMatch.isPending}
              >
                {createMatch.isPending ? 'Creating...' : 'Create Match'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateMatchModal;

