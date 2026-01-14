/**
 * OpenTCG Frontend - Tournament Detail Page
 * Displays detailed tournament information
 */

import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTournament } from '../../application/hooks';
import { useAvailableSets } from '../../../cards/application/hooks';
import { useDecks, useDeleteDeck, useValidateDeck } from '../../../decks/application/hooks';
import { TournamentDetail } from '../components';
import { TournamentMapper } from '../../infrastructure/mappers/TournamentMapper';
import { API_BASE_URL } from '../../../../shared/constants';
import { DeckList, CreateDeckModal } from '../../../decks/presentation/components';
import { useMatches } from '../../matches/application/hooks';
import { MatchList, CreateMatchModal, JoinMatchModal } from '../../matches/presentation/components';
import { MatchState } from '../../matches/domain/types/match.types';
import { useAuth } from '../../../auth/application/hooks';

export const TournamentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, isLoading, isError, error } = useTournament(id || '');
  const { data: setsData, isLoading: setsLoading } = useAvailableSets();
  const { data: decksData, isLoading: decksLoading } = useDecks(id);
  const deleteDeck = useDeleteDeck();
  const validateDeck = useValidateDeck();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCreateMatchModalOpen, setIsCreateMatchModalOpen] = useState(false);
  const [joinMatchId, setJoinMatchId] = useState<string | null>(null);

  // Fetch all matches (no state filter) - we'll filter client-side
  const { data: allMatchesData, isLoading: allMatchesLoading } = useMatches(
    id || '',
    undefined, // No state filter - get all matches
    user?.id || null
  );

  // Filter for waiting matches (WAITING_FOR_PLAYERS state)
  const waitingMatches = useMemo(() => {
    if (!allMatchesData?.matches) return [];
    return allMatchesData.matches.filter(
      (match) => match.state === MatchState.WAITING_FOR_PLAYERS
    );
  }, [allMatchesData]);

  // Filter for running matches (all active states except WAITING_FOR_PLAYERS, MATCH_ENDED, CANCELLED)
  const runningMatches = useMemo(() => {
    if (!allMatchesData?.matches) return [];
    return allMatchesData.matches.filter(
      (match) =>
        match.state === MatchState.DECK_VALIDATION ||
        match.state === MatchState.MATCH_APPROVAL ||
        match.state === MatchState.PRE_GAME_SETUP ||
        match.state === MatchState.DRAWING_CARDS ||
        match.state === MatchState.SET_PRIZE_CARDS ||
        match.state === MatchState.SELECT_ACTIVE_POKEMON ||
        match.state === MatchState.SELECT_BENCH_POKEMON ||
        match.state === MatchState.FIRST_PLAYER_SELECTION ||
        match.state === MatchState.INITIAL_SETUP ||
        match.state === MatchState.PLAYER_TURN ||
        match.state === MatchState.BETWEEN_TURNS
    );
  }, [allMatchesData]);

  // Calculate allowed sets (all sets minus banned sets)
  const allowedSets = useMemo(() => {
    if (!setsData?.sets || !data) return [];
    
    const tournament = TournamentMapper.toDomain(data);
    
    // If no banned sets, all sets are allowed
    if (tournament.bannedSets.length === 0) {
      return setsData.sets;
    }
    
    // Filter out banned sets
    return setsData.sets.filter(set => 
      !tournament.bannedSets.includes(set.setName)
    );
  }, [setsData, data]);

  const handleSetClick = (set: { author: string; setName: string; version: string }) => {
    navigate(`/sets/${set.author}/${encodeURIComponent(set.setName)}/${set.version}`);
  };

  const handleDeleteDeck = async (deckId: string) => {
    try {
      await deleteDeck.mutateAsync({ id: deckId, tournamentId: id });
    } catch (err) {
      // Error is already handled by mutation error state
    }
  };

  const handleValidateDeck = async (deckId: string) => {
    if (!id) return;
    try {
      await validateDeck.mutateAsync({ id: deckId, tournamentId: id });
    } catch (err) {
      // Error is already handled by mutation error state
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-900 font-semibold">Loading tournament: {id}</p>
            <p className="text-blue-700 text-sm mt-1">Fetching from: {API_BASE_URL}/tournaments/{id}</p>
          </div>
          <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
          <div className="space-y-6">
            <div className="h-64 bg-gray-100 rounded-lg animate-pulse"></div>
            <div className="h-96 bg-gray-100 rounded-lg animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/tournaments')}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Tournaments
          </button>

          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start">
              <svg
                className="w-6 h-6 text-red-600 mt-0.5 mr-3 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-semibold text-red-900 mb-1">Tournament Not Found</h3>
                <p className="text-red-700 text-sm">
                  {error?.message || 'The requested tournament could not be found.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate('/tournaments')}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Tournaments
          </button>

          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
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
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Tournament Not Found</h3>
            <p className="text-gray-600">The requested tournament does not exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const tournament = TournamentMapper.toDomain(data);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => navigate('/tournaments')}
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Tournaments
        </button>


        {/* Tournament Detail Component */}
        <TournamentDetail tournament={tournament} />

        {/* Allowed Sets Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Allowed Sets
            {tournament.bannedSets.length === 0 && (
              <span className="ml-3 text-sm font-normal text-green-600">(All sets allowed)</span>
            )}
          </h2>

          {setsLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse"></div>
              ))}
            </div>
          )}

          {!setsLoading && allowedSets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {allowedSets.map((set) => (
                <button
                  key={set.setIdentifier}
                  onClick={() => handleSetClick(set)}
                  className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all text-left group"
                >
                  {/* Set Logo */}
                  {set.logoUrl ? (
                    <img
                      src={set.logoUrl}
                      alt={set.setName}
                      className="w-16 h-16 object-contain flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg
                        className="w-8 h-8 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                        />
                      </svg>
                    </div>
                  )}

                  {/* Set Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                      {set.setName}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-gray-600">
                      <span>{set.author}</span>
                      <span>•</span>
                      <span>v{set.version}</span>
                      <span>•</span>
                      <span>{set.totalCards} cards</span>
                    </div>
                    {set.official && (
                      <span className="inline-block mt-2 text-xs px-2 py-0.5 bg-green-100 text-green-800 rounded-full">
                        Official
                      </span>
                    )}
                  </div>

                  {/* Arrow Icon */}
                  <svg
                    className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              ))}
            </div>
          )}

          {!setsLoading && allowedSets.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>No sets are allowed in this tournament.</p>
            </div>
          )}
        </div>

        {/* Decks Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Decks
              {decksData && (
                <span className="ml-3 text-lg font-normal text-gray-600">
                  ({decksData.count})
                </span>
              )}
            </h2>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Deck
            </button>
          </div>

          <DeckList
            decks={decksData?.decks || []}
            isLoading={decksLoading}
            onValidate={handleValidateDeck}
            onDelete={handleDeleteDeck}
            tournamentId={id}
          />
        </div>

        {/* Matches Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Open Matches
              {waitingMatches.length > 0 && (
                <span className="ml-3 text-lg font-normal text-gray-600">
                  ({waitingMatches.length})
                </span>
              )}
            </h2>
            <button
              onClick={() => setIsCreateMatchModalOpen(true)}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 transition-colors"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Match
            </button>
          </div>

          <MatchList
            matches={waitingMatches}
            isLoading={allMatchesLoading}
            onJoin={(matchId) => setJoinMatchId(matchId)}
            tournamentId={id}
          />
        </div>

        {/* Current Running Matches Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Current Running Matches
              {runningMatches.length > 0 && (
                <span className="ml-3 text-lg font-normal text-gray-600">
                  ({runningMatches.length})
                </span>
              )}
            </h2>
          </div>

          <MatchList
            matches={runningMatches}
            isLoading={allMatchesLoading}
            onJoin={(matchId) => setJoinMatchId(matchId)}
            tournamentId={id}
            emptyTitle="No Running Matches"
            emptyMessage="No matches are currently in progress."
          />
        </div>
      </div>

      {/* Create Deck Modal */}
      <CreateDeckModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        tournamentId={id}
      />

      {/* Create Match Modal */}
      <CreateMatchModal
        isOpen={isCreateMatchModalOpen}
        onClose={() => setIsCreateMatchModalOpen(false)}
        tournamentId={id || ''}
      />

      {/* Join Match Modal */}
      {joinMatchId && (
        <JoinMatchModal
          isOpen={!!joinMatchId}
          onClose={() => setJoinMatchId(null)}
          matchId={joinMatchId}
          tournamentId={id || ''}
        />
      )}
    </div>
  );
};

export default TournamentDetailPage;

