/**
 * OpenTCG Frontend - Create Match Modal Component
 * Modal for creating new matches
 */

import React, { useState } from 'react';
import { useCreateMatch, useAiPlayers } from '../../../application/hooks';
import { CreateMatchRequest } from '../../../domain/types/match.types';
import { useDecks } from '../../../../../decks/application/hooks';
import { Deck as DeckEntity } from '../../../../../decks/domain/entities/Deck';
import { useAuth } from '../../../../../auth/application/hooks';
import { ErrorWithMessage } from '../../../../../../shared/types/common.types';

interface CreateMatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  tournamentId: string;
}

export const CreateMatchModal: React.FC<CreateMatchModalProps> = ({
  isOpen,
  onClose,
  tournamentId,
}) => {
  const [selectedDeckId, setSelectedDeckId] = useState<string>('');
  const [matchType, setMatchType] = useState<'human' | 'ai'>('human');
  const [selectedAiPlayerId, setSelectedAiPlayerId] = useState<string>('');
  const [selectedAiDeckId, setSelectedAiDeckId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const createMatch = useCreateMatch();
  const { data: decksData, isLoading: decksLoading } = useDecks(tournamentId);
  const { data: aiPlayersData, isLoading: aiPlayersLoading } = useAiPlayers();
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate required fields for AI matches
    if (matchType === 'ai') {
      if (!user) {
        setError('You must be logged in to create a match against AI. Player ID is required.');
        return;
      }
      if (!selectedDeckId) {
        setError('Your deck is required when playing against AI');
        return;
      }
      if (!selectedAiPlayerId) {
        setError('Please select an AI player');
        return;
      }
      if (!selectedAiDeckId) {
        setError('Please select a deck for the AI player');
        return;
      }
    }

    const finalDeckId = selectedDeckId || undefined;

    try {
      const request: CreateMatchRequest = {
        tournamentId,
        player1Id: user?.id || undefined,
        player1DeckId: finalDeckId,
        vsAi: matchType === 'ai',
        aiPlayerId: matchType === 'ai' ? selectedAiPlayerId : undefined,
        aiDeckId: matchType === 'ai' ? selectedAiDeckId : undefined,
      };

      await createMatch.mutateAsync(request);
      
      setSelectedDeckId('');
      setMatchType('human');
      setSelectedAiPlayerId('');
      setSelectedAiDeckId('');
      onClose();
    } catch (err: unknown) {
      const error = err as ErrorWithMessage;
      setError(error.message || 'Failed to create match');
    }
  };

  const handleClose = () => {
    setSelectedDeckId('');
    setMatchType('human');
    setSelectedAiPlayerId('');
    setSelectedAiDeckId('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  const decks = decksData?.decks || [];
  const aiPlayers = aiPlayersData || [];
  const isVsAi = matchType === 'ai';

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

            {user && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  Creating match as: <span className="font-semibold">{user.getDisplayName()}</span>
                </p>
              </div>
            )}

            {/* Match Type Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Match Type
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="matchType"
                    value="human"
                    checked={matchType === 'human'}
                    onChange={(_e) => {
                      setMatchType('human');
                      setSelectedAiPlayerId('');
                      setSelectedAiDeckId('');
                    }}
                    className="mr-2"
                    disabled={createMatch.isPending}
                  />
                  <span className="text-sm text-gray-700">Play vs Human</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="matchType"
                    value="ai"
                    checked={matchType === 'ai'}
                    onChange={(_e) => setMatchType('ai')}
                    className="mr-2"
                    disabled={createMatch.isPending}
                  />
                  <span className="text-sm text-gray-700">Play vs AI</span>
                </label>
              </div>
            </div>

            {/* AI Player Selection (only when vs AI) */}
            {isVsAi && (
              <div className="mb-4">
                <label htmlFor="aiPlayerId" className="block text-sm font-medium text-gray-700 mb-2">
                  AI Player <span className="text-red-500">*</span>
                </label>
                {aiPlayersLoading ? (
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                    Loading AI players...
                  </div>
                ) : aiPlayers.length === 0 ? (
                  <div className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500">
                    No AI players available
                  </div>
                ) : (
                  <select
                    id="aiPlayerId"
                    value={selectedAiPlayerId}
                    onChange={(e) => setSelectedAiPlayerId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    disabled={createMatch.isPending}
                    required
                  >
                    <option value="">Select an AI player</option>
                    {aiPlayers.map((aiPlayer) => (
                      <option key={aiPlayer.id} value={aiPlayer.id}>
                        {aiPlayer.name} {aiPlayer.version && `(v${aiPlayer.version})`}
                      </option>
                    ))}
                  </select>
                )}
                {aiPlayers.length > 0 && selectedAiPlayerId && (
                  <p className="mt-1 text-xs text-gray-500">
                    {aiPlayers.find((p) => p.id === selectedAiPlayerId)?.description}
                  </p>
                )}
              </div>
            )}

            {/* AI Deck Selection (only when vs AI and AI player is selected) */}
            {isVsAi && selectedAiPlayerId && (
              <div className="mb-4">
                <label htmlFor="aiDeckId" className="block text-sm font-medium text-gray-700 mb-2">
                  AI Player Deck <span className="text-red-500">*</span>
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
                    id="aiDeckId"
                    value={selectedAiDeckId}
                    onChange={(e) => setSelectedAiDeckId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    disabled={createMatch.isPending}
                    required
                  >
                    <option value="">Select a deck for AI player</option>
                    {decks.map((deck: DeckEntity) => (
                      <option key={deck.id} value={deck.id}>
                        {deck.name} {deck.isValid ? '✓' : '(Invalid)'}
                      </option>
                    ))}
                  </select>
                )}
                {selectedAiDeckId && (
                  <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-md">
                    <p className="text-sm text-purple-800">
                      <span className="font-semibold">AI Deck:</span>{' '}
                      {decks.find((deck) => deck.id === selectedAiDeckId)?.name || 'Unknown'}
                      {decks.find((deck) => deck.id === selectedAiDeckId)?.isValid ? (
                        <span className="ml-2 text-green-600">✓ Valid</span>
                      ) : (
                        <span className="ml-2 text-red-600">⚠ Invalid</span>
                      )}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="mb-4">
              <label htmlFor="deckId" className="block text-sm font-medium text-gray-700 mb-2">
                Your Deck {isVsAi && <span className="text-red-500">*</span>}
                {!isVsAi && <span className="text-gray-500 text-xs">(optional)</span>}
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
                    required={isVsAi}
                  >
                    <option value="">Select a deck {isVsAi ? '' : '(optional)'}</option>
                  {decks.map((deck: DeckEntity) => (
                    <option key={deck.id} value={deck.id}>
                      {deck.name} {deck.isValid ? '✓' : '(Invalid)'}
                    </option>
                  ))}
                </select>
              )}
              {selectedDeckId && (
                <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-800">
                    <span className="font-semibold">Selected Deck:</span>{' '}
                    {decks.find((deck) => deck.id === selectedDeckId)?.name || 'Unknown'}
                    {decks.find((deck) => deck.id === selectedDeckId)?.isValid ? (
                      <span className="ml-2 text-green-600">✓ Valid</span>
                    ) : (
                      <span className="ml-2 text-red-600">⚠ Invalid</span>
                    )}
                  </p>
                </div>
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

