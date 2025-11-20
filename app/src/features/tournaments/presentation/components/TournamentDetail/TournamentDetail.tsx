/**
 * OpenTCG Frontend - Tournament Detail Component
 * Displays full tournament information
 */

import React from 'react';
import { Tournament } from '../../../domain/entities/Tournament';

interface TournamentDetailProps {
  tournament: Tournament;
}

export const TournamentDetail: React.FC<TournamentDetailProps> = ({ tournament }) => {
  const getStatusColorClasses = () => {
    switch (tournament.getStatusColor()) {
      case 'green':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'blue':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'red':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'gray':
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{tournament.name}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColorClasses()}`}
              >
                {tournament.getStatusDisplay()}
              </span>
              {tournament.format && (
                <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-purple-100 text-purple-800">
                  {tournament.format}
                </span>
              )}
              {tournament.regulationMark && (
                <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200">
                  Regulation: {tournament.regulationMark}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Basic Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          {tournament.startDate && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Start Date</p>
              <p className="text-base font-medium text-gray-900">
                {tournament.formatDate(tournament.startDate)}
              </p>
            </div>
          )}
          {tournament.endDate && (
            <div>
              <p className="text-sm text-gray-600 mb-1">End Date</p>
              <p className="text-base font-medium text-gray-900">
                {tournament.formatDate(tournament.endDate)}
              </p>
            </div>
          )}
          {tournament.maxParticipants && (
            <div>
              <p className="text-sm text-gray-600 mb-1">Participants</p>
              <p className="text-base font-medium text-gray-900">
                {tournament.currentParticipants || 0} / {tournament.maxParticipants}
              </p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-600 mb-1">Author</p>
            <p className="text-base font-medium text-gray-900">
              {tournament.author} (v{tournament.version})
            </p>
          </div>
        </div>
      </div>

      {/* Deck Rules Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Deck Construction Rules</h2>
        
        <div className="space-y-4">
          {/* Deck Size */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Deck Size</h3>
            <p className="text-base text-gray-900">
              {tournament.deckRules.deckSize.exact
                ? `Exactly ${tournament.deckRules.deckSize.exact} cards`
                : `${tournament.deckRules.deckSize.min || 0} - ${tournament.deckRules.deckSize.max || '∞'} cards`}
            </p>
          </div>

          {/* Max Copies */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Maximum Copies per Card</h3>
            <p className="text-base text-gray-900">{tournament.deckRules.maxCopiesPerCard}</p>
          </div>

          {/* Min Basic Pokemon */}
          {tournament.deckRules.minBasicPokemon !== undefined && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Minimum Basic Pokémon</h3>
              <p className="text-base text-gray-900">{tournament.deckRules.minBasicPokemon}</p>
            </div>
          )}

          {/* Restricted Cards */}
          {tournament.deckRules.restrictedCards.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Restricted Cards</h3>
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <ul className="space-y-2">
                  {tournament.deckRules.restrictedCards.map((card, idx) => (
                    <li key={idx} className="flex items-center justify-between">
                      <span className="text-sm text-gray-900">{card.cardName}</span>
                      <span className="text-sm font-medium text-yellow-800">
                        Max {card.maxCopies} {card.maxCopies === 1 ? 'copy' : 'copies'}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Banned Sets Section */}
      {tournament.bannedSets.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Banned Sets</h2>
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <ul className="space-y-2">
              {tournament.bannedSets.map((setName, idx) => (
                <li key={idx} className="flex items-center text-sm text-gray-900">
                  <svg
                    className="w-4 h-4 mr-2 text-red-600 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
                    />
                  </svg>
                  {setName}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Set-Specific Banned Cards */}
      {tournament.setBannedCards.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Set-Specific Banned Cards</h2>
          <div className="space-y-4">
            {tournament.setBannedCards.map((setBan, idx) => (
              <div key={idx} className="bg-red-50 border border-red-200 rounded-md p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{setBan.setName}</h3>
                <ul className="space-y-1">
                  {setBan.bannedCards.map((cardName, cardIdx) => (
                    <li key={cardIdx} className="flex items-center text-sm text-gray-800">
                      <svg
                        className="w-3 h-3 mr-2 text-red-600 flex-shrink-0"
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
                      {cardName}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Tournament Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-600">Created:</span>{' '}
            <span className="text-gray-900 font-medium">
              {new Date(tournament.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
          <div>
            <span className="text-gray-600">Last Updated:</span>{' '}
            <span className="text-gray-900 font-medium">
              {new Date(tournament.updatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentDetail;

