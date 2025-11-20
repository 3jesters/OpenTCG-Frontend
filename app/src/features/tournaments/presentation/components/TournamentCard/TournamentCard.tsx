/**
 * OpenTCG Frontend - Tournament Card Component
 * Displays tournament summary in list view
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Tournament } from '../../../domain/entities/Tournament';
import { ROUTES } from '../../../../../shared/constants';

interface TournamentCardProps {
  tournament: Tournament;
}

export const TournamentCard: React.FC<TournamentCardProps> = ({ tournament }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(ROUTES.TOURNAMENT_DETAIL(tournament.id));
  };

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
    <div
      onClick={handleClick}
      className="bg-white rounded-lg border border-gray-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer p-6"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1">
          {tournament.name}
        </h3>
        <span
          className={`ml-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColorClasses()} whitespace-nowrap`}
        >
          {tournament.getStatusDisplay()}
        </span>
      </div>

      {/* Format */}
      {tournament.format && (
        <div className="mb-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-medium bg-purple-100 text-purple-800">
            {tournament.format}
          </span>
        </div>
      )}

      {/* Date Range */}
      <div className="flex items-center text-sm text-gray-600 mb-3">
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
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className="line-clamp-1">{tournament.getDateRangeDisplay()}</span>
      </div>

      {/* Participants */}
      {tournament.maxParticipants && (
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
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <span>
            {tournament.currentParticipants || 0} / {tournament.maxParticipants} participants
          </span>
        </div>
      )}

      {/* Regulation Mark */}
      {tournament.regulationMark && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-500">
            Regulation: <span className="font-medium">{tournament.regulationMark}</span>
          </span>
        </div>
      )}
    </div>
  );
};

export default TournamentCard;

