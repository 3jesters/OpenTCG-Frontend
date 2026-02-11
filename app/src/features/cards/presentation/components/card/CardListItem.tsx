/**
 * OpenTCG Frontend - Card List Item Component
 * Displays a single card in a grid/list view
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CardSummary } from '../../../../../types';
import { canonicalCardIdForUrl } from '../../../../../shared/utils';

interface CardListItemProps {
  card: CardSummary;
}

export const CardListItem: React.FC<CardListItemProps> = ({ card }) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleClick = () => {
    navigate(`/cards/${canonicalCardIdForUrl(card.cardId)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  // Get rarity color
  const getRarityColor = (rarity?: string) => {
    switch (rarity) {
      case 'RARE_HOLO':
      case 'RARE_HOLO_EX':
      case 'RARE_HOLO_GX':
      case 'RARE_HOLO_V':
      case 'RARE_HOLO_VMAX':
        return 'from-purple-500 to-pink-500';
      case 'RARE':
      case 'RARE_ULTRA':
        return 'from-yellow-500 to-orange-500';
      case 'UNCOMMON':
        return 'from-gray-500 to-gray-600';
      default:
        return 'from-gray-400 to-gray-500';
    }
  };

  // Format rarity text
  const formatRarity = (rarity?: string) => {
    if (!rarity) return 'Common';
    return rarity
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <article
      className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer group hover:scale-[1.08] hover:z-10 relative"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      {/* Card Image */}
      <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 aspect-[3/4] flex items-center justify-center overflow-hidden rounded-t-lg">
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-pulse flex space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
            </div>
          </div>
        )}

        {imageError ? (
          <div className="flex flex-col items-center justify-center p-4 text-gray-400">
            <svg className="w-16 h-16 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-xs text-center">Image unavailable</p>
          </div>
        ) : (
          <img
            src={card.imageUrl}
            alt={card.name}
            className={`w-full h-full object-contain transition-all duration-300 group-hover:scale-105 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            loading="lazy"
          />
        )}

        {/* Rarity Badge */}
        {card.rarity && (
          <div className="absolute top-2 right-2">
            <div
              className={`px-2 py-1 rounded-full text-xs font-semibold text-white bg-gradient-to-r ${getRarityColor(
                card.rarity
              )} shadow-lg`}
            >
              {formatRarity(card.rarity)}
            </div>
          </div>
        )}

        {/* Card Number Badge */}
        {card.cardNumber && (
          <div className="absolute bottom-2 left-2">
            <div className="px-2 py-1 rounded-full text-xs font-semibold bg-black bg-opacity-60 text-white">
              #{card.cardNumber}
            </div>
          </div>
        )}
      </div>

      {/* Card Info */}
      <div className="p-3">
        <h3 className="font-bold text-gray-900 text-base mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
          {card.name}
        </h3>

        {/* Card Type and Pokemon Type */}
        <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
          {card.pokemonType && (
            <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-700 font-medium">
              {card.pokemonType}
            </span>
          )}
          {card.cardType && (
            <span className="text-gray-500">{card.cardType}</span>
          )}
        </div>

        {/* HP */}
        {card.hp && (
          <div className="flex items-center gap-1 text-sm">
            <span className="text-gray-500">HP:</span>
            <span className="font-semibold text-red-600">{card.hp}</span>
          </div>
        )}
      </div>

      {/* Hover Effect Footer */}
      <div className="px-3 pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="text-blue-600 text-xs font-medium flex items-center">
          View Details
          <svg
            className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform"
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

export default CardListItem;

