/**
 * OpenTCG Frontend - Create Deck Modal Component
 * Modal for creating new decks
 */

import React, { useState } from 'react';
import { useCreateDeck, useValidateDeck } from '../../../application/hooks';
import { CreateDeckRequest } from '../../../domain/types/deck.types';
import { ErrorWithMessage } from '../../../../../shared/types/common.types';

interface CreateDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId?: string;
  createdBy?: string;
}

export const CreateDeckModal: React.FC<CreateDeckModalProps> = ({
  isOpen,
  onClose,
  tournamentId,
  createdBy = 'player-1', // Default creator, should come from auth context in future
}) => {
  const [deckName, setDeckName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const createDeck = useCreateDeck();
  const validateDeck = useValidateDeck();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!deckName.trim()) {
      setError('Deck name is required');
      return;
    }

    try {
      const request: CreateDeckRequest = {
        name: deckName.trim(),
        createdBy,
        tournamentId,
        cards: [], // Start with empty deck, can be built later
      };

      const newDeck = await createDeck.mutateAsync(request);
      
      // Automatically validate if deck is associated with a tournament
      // Note: Empty decks will fail validation, but this updates the validation status
      if (tournamentId && newDeck.id) {
        try {
          await validateDeck.mutateAsync({ id: newDeck.id, tournamentId });
        } catch {
          // Validation errors are expected for empty decks, so we don't show them
        }
      }
      
      setDeckName('');
      onClose();
    } catch (err: unknown) {
      const error = err as ErrorWithMessage;
      setError(error.message || 'Failed to create deck');
    }
  };

  const handleClose = () => {
    setDeckName('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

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
            <h2 className="text-2xl font-bold text-gray-900">Create New Deck</h2>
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
              <label htmlFor="deckName" className="block text-sm font-medium text-gray-700 mb-2">
                Deck Name
              </label>
              <input
                type="text"
                id="deckName"
                value={deckName}
                onChange={(e) => setDeckName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter deck name"
                disabled={createDeck.isPending}
                autoFocus
              />
            </div>

            {tournamentId && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  This deck will be associated with the tournament.
                </p>
              </div>
            )}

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
                disabled={createDeck.isPending}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={createDeck.isPending || !deckName.trim()}
              >
                {createDeck.isPending ? 'Creating...' : 'Create Deck'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateDeckModal;

