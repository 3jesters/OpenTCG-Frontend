/**
 * OpenTCG Frontend - Home Page
 */

import React from 'react';
import { useTournaments } from '../../../tournaments/application/hooks';
import { TournamentCard } from '../../../tournaments/presentation/components';
import { TournamentMapper } from '../../../tournaments/infrastructure/mappers/TournamentMapper';

export const HomePage: React.FC = () => {
  const { data: tournamentsData, isLoading, isError } = useTournaments();

  // Get featured tournaments (limit to 6 for homepage)
  const featuredTournaments = tournamentsData?.tournaments 
    ? TournamentMapper.toDomainList(tournamentsData.tournaments).slice(0, 6)
    : [];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to OpenTCG
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Browse thousands of trading card game cards and join competitive tournaments
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/tournaments" className="btn-primary">
            View Tournaments
          </a>
          <a href="/sets" className="btn-secondary">
            Browse Sets
          </a>
          <a href="/search" className="btn-secondary">
            Search Cards
          </a>
        </div>
      </div>
      
      <div className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Tournaments</h2>
          <a 
            href="/tournaments" 
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            View All →
          </a>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-100 rounded-lg animate-pulse"></div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">Failed to load tournaments. Please try again later.</p>
          </div>
        )}

        {/* Tournaments Grid */}
        {!isLoading && !isError && featuredTournaments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isError && featuredTournaments.length === 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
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
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Tournaments Yet</h3>
            <p className="text-gray-600">Check back soon for upcoming tournaments!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;

