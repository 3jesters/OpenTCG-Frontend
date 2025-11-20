/**
 * OpenTCG Frontend - Set Browser Page
 * Browse all available card sets
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAvailableSets } from '../../application/hooks';
import { SetCard } from '../components/SetCard';
import { CardSet } from '../../../../types';

export const SetBrowserPage: React.FC = () => {
  const navigate = useNavigate();
  const [authorFilter, setAuthorFilter] = useState<string>('');
  const [officialFilter, setOfficialFilter] = useState<boolean | undefined>(undefined);

  // Fetch available sets (from file system)
  const { data, isLoading, error, isFetching } = useAvailableSets({
    author: authorFilter || undefined,
    official: officialFilter,
  });

  const handleSetClick = (set: CardSet) => {
    // Navigate to set detail page
    navigate(`/sets/${set.author}/${encodeURIComponent(set.setName)}/${set.version}`);
  };

  const handleClearFilters = () => {
    setAuthorFilter('');
    setOfficialFilter(undefined);
  };

  const hasFilters = authorFilter || officialFilter !== undefined;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Browse Card Sets</h1>
        <p className="text-gray-600">
          Explore trading card sets from various authors and collections
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
          {/* Author filter */}
          <div className="flex-1">
            <label
              htmlFor="author-filter"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Filter by Author
            </label>
            <input
              id="author-filter"
              type="text"
              value={authorFilter}
              onChange={(e) => setAuthorFilter(e.target.value)}
              placeholder="e.g., pokemon"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Official filter */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Set Type
            </label>
            <select
              value={
                officialFilter === undefined
                  ? 'all'
                  : officialFilter
                  ? 'official'
                  : 'community'
              }
              onChange={(e) => {
                const value = e.target.value;
                setOfficialFilter(
                  value === 'all' ? undefined : value === 'official'
                );
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Sets</option>
              <option value="official">Official Only</option>
              <option value="community">Community Only</option>
            </select>
          </div>

          {/* Clear filters button */}
          {hasFilters && (
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filter status indicator */}
        {isFetching && !isLoading && (
          <div className="mt-3 text-sm text-blue-600 flex items-center">
            <svg
              className="animate-spin h-4 w-4 mr-2"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Updating results...
          </div>
        )}
      </div>

      {/* Loading state */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-16">
          <svg
            className="animate-spin h-12 w-12 text-blue-600 mb-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <p className="text-gray-600 text-lg">Loading card sets...</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <svg
            className="w-12 h-12 text-red-600 mx-auto mb-4"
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
          <h3 className="text-lg font-semibold text-red-900 mb-2">
            Failed to Load Sets
          </h3>
          <p className="text-red-700 mb-4">{error.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Results */}
      {!isLoading && !error && data && (
        <>
          {/* Results count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-gray-600">
              <span className="font-semibold text-gray-900">{data.total}</span>{' '}
              {data.total === 1 ? 'set' : 'sets'} found
              {isFetching && (
                <span className="ml-2 text-blue-600 text-sm">(cached)</span>
              )}
            </p>
          </div>

          {/* Empty state */}
          {data.sets.length === 0 && (
            <div className="text-center py-16">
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
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                />
              </svg>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Sets Found
              </h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your filters or clearing them
              </p>
              {hasFilters && (
                <button
                  onClick={handleClearFilters}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          )}

          {/* Sets grid */}
          {data.sets.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.sets.map((set) => (
                <SetCard key={set.setIdentifier} set={set} onClick={handleSetClick} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default SetBrowserPage;

