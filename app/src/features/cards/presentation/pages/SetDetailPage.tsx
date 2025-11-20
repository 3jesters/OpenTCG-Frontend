/**
 * OpenTCG Frontend - Set Detail Page
 * Displays all cards from a specific set with infinite scroll
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import InfiniteScroll from 'react-infinite-scroll-component';
import { usePreviewSetCards } from '../../application/hooks';
import { CardListItem } from '../components/card';
import { CardSummary } from '../../../../types';

export const SetDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { author, setName, version } = useParams<{
    author: string;
    setName: string;
    version: string;
  }>();

  // Preview cards from the set (without loading into memory)
  const { data, isLoading, error } = usePreviewSetCards(
    author || '',
    setName || '',
    version || ''
  );

  // Infinite scroll state
  const [displayedCards, setDisplayedCards] = useState<CardSummary[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 24; // Load 24 cards at a time (4 rows of 6 on desktop)

  const decodedSetName = setName ? decodeURIComponent(setName) : '';

  // Initialize displayed cards when data loads
  useEffect(() => {
    if (data?.cards) {
      // Show first batch of cards
      const initialCards = data.cards.slice(0, ITEMS_PER_PAGE);
      setDisplayedCards(initialCards);
      setHasMore(data.cards.length > ITEMS_PER_PAGE);
    }
  }, [data?.cards]);

  // Load more cards function
  const loadMoreCards = () => {
    if (!data?.cards) return;

    const currentLength = displayedCards.length;
    const nextBatch = data.cards.slice(
      currentLength,
      currentLength + ITEMS_PER_PAGE
    );

    // Add next batch to displayed cards
    setDisplayedCards([...displayedCards, ...nextBatch]);

    // Check if we've loaded all cards
    if (currentLength + nextBatch.length >= data.cards.length) {
      setHasMore(false);
    }
  };

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        {/* Header Skeleton */}
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded w-64 mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
        </div>

        {/* Cards Grid Skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="aspect-[3/4] bg-gray-200 animate-pulse"></div>
              <div className="p-3">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center max-w-2xl mx-auto">
          <svg
            className="w-16 h-16 text-red-600 mx-auto mb-4"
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
          <h2 className="text-2xl font-bold text-red-900 mb-2">Failed to Load Cards</h2>
          <p className="text-red-700 mb-6">{error.message}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Retry
            </button>
            <button
              onClick={() => navigate('/sets')}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Back to Sets
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty state (no cards)
  if (!data || data.cards.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/sets')}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4 font-medium"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Sets
          </button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{decodedSetName}</h1>
          <p className="text-gray-600">
            By {author} • Version {version}
          </p>
        </div>

        <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Cards Found</h3>
          <p className="text-gray-600">This set doesn't contain any cards yet.</p>
        </div>
      </div>
    );
  }

  // Success state - display cards with infinite scroll
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/sets')}
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4 font-medium transition-colors"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Sets
        </button>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{decodedSetName}</h1>
            <p className="text-gray-600 text-lg mb-4">
        By {author} • Version {version}
      </p>
            {data.set && (
              <>
                {data.set.description && (
                  <p className="text-gray-700 mb-4 max-w-3xl">{data.set.description}</p>
                )}
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500">Total Cards:</span>
                    <span className="font-semibold text-gray-900">{data.count}</span>
                  </div>
                  {data.set.dateReleased && (
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500">Released:</span>
                      <span className="font-semibold text-gray-900">
                        {new Date(data.set.dateReleased).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                  )}
                  {data.set.official && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      ✓ Official Set
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Infinite Scroll Cards Grid */}
      <InfiniteScroll
        dataLength={displayedCards.length}
        next={loadMoreCards}
        hasMore={hasMore}
        loader={
          <div className="col-span-full text-center py-8">
            <div className="inline-flex items-center gap-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 font-medium">Loading more cards...</p>
            </div>
          </div>
        }
        endMessage={
          <div className="col-span-full text-center py-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-lg">
              <svg
                className="w-5 h-5 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              <p className="text-green-800 font-medium">
                ✨ You've seen all {data.cards.length} cards!
              </p>
            </div>
          </div>
        }
        scrollThreshold={0.8}
        style={{ overflow: 'visible' }}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {displayedCards.map((card) => (
            <CardListItem key={card.cardId} card={card} />
          ))}
        </div>
      </InfiniteScroll>

      {/* Progress Indicator */}
      {hasMore && (
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Showing {displayedCards.length} of {data.cards.length} cards
          </p>
          <div className="mt-2 w-full max-w-md mx-auto bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(displayedCards.length / data.cards.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
        <p className="font-semibold mb-1">💡 Tips</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Scroll down to load more cards automatically</li>
          <li>Click on any card to view its full details</li>
          <li>Images load lazily as you scroll for better performance</li>
        </ul>
      </div>
    </div>
  );
};

export default SetDetailPage;
