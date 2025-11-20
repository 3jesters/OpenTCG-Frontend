/**
 * OpenTCG Frontend - Set Card Component
 * Displays a card set with metadata
 */

import React, { useState } from 'react';
import { CardSet } from '../../../../../types';
import { formatDate, formatNumber } from '../../../../../shared/utils';

interface SetCardProps {
  set: CardSet;
  onClick?: (set: CardSet) => void;
}

export const SetCard: React.FC<SetCardProps> = ({ set, onClick }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  const handleClick = () => {
    if (onClick) {
      onClick(set);
    }
  };

  const hasLogo = set.logoUrl && !imageError;

  return (
    <article
      className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer group flex flex-col"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      {/* Logo section - always render to maintain consistent card height */}
      <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center h-[160px] border-b border-gray-200 flex-shrink-0">
        {hasLogo ? (
          <>
          {/* Loading skeleton */}
          {!imageLoaded && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="animate-pulse flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              </div>
            </div>
          )}
          
          {/* Actual logo */}
          <img
            src={set.logoUrl}
            alt={`${set.setName} logo`}
            className={`max-w-full max-h-32 object-contain transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            loading="lazy"
          />
          </>
        ) : (
          /* Placeholder for sets without logos */
          <div className="flex items-center justify-center w-full h-full">
            <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        </div>
      )}
      </div>

      {/* Header with set name */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 group-hover:from-blue-700 group-hover:to-blue-800 transition-colors">
        <h3 className="text-xl font-bold text-white mb-1">{set.setName}</h3>
        <p className="text-blue-100 text-sm">by {set.author}</p>
      </div>

      {/* Body with details */}
      <div className="p-4">
        {/* Description */}
        {set.description && (
          <p className="text-gray-600 text-sm mb-4 line-clamp-2">
            {set.description}
          </p>
        )}

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Total Cards
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {formatNumber(set.totalCards)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              Version
            </p>
            <p className="text-lg font-semibold text-gray-900">
              v{set.version}
            </p>
          </div>
        </div>

        {/* Release date */}
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500">Released:</span>
          <span className="text-gray-700 font-medium">
            {formatDate(set.dateReleased)}
          </span>
        </div>

        {/* Official badge */}
        {set.official && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              ✓ Official Set
            </span>
          </div>
        )}
      </div>

      {/* Footer hover effect */}
      <div className="px-4 pb-4">
        <div className="text-blue-600 text-sm font-medium group-hover:text-blue-700 flex items-center">
          View Cards
          <svg
            className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform"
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
        </div>
      </div>
    </article>
  );
};

export default SetCard;

