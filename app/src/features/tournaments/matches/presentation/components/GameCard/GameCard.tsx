/**
 * OpenTCG Frontend - Game Card Component
 * Displays a card in the game with hover effects and status indicators
 */

import React, { useState, useEffect } from 'react';
import { PokemonInPlay, StatusEffect } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { API_BASE_URL } from '../../../../../../shared/constants/api';
import { CARD_BACK_IMAGE_URL } from '../../../../../../shared/constants/cards';

interface GameCardProps {
  cardId: string;
  card?: CardSummary; // Optional card data with imageUrl (CardSummary is sufficient for display)
  pokemon?: PokemonInPlay;
  isFaceDown?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void; // Handler for double-click to show card details
  isSelectable?: boolean;
  isSelected?: boolean;
  isHighlightable?: boolean; // Whether this card is a valid target (green highlight)
  isTarget?: boolean; // Whether this card is currently being targeted
  highlightType?: 'SELECTED' | 'HIGHLIGHTABLE' | 'DISABLED' | 'HOVER';
  className?: string;
}

export const GameCard: React.FC<GameCardProps> = ({
  cardId,
  card,
  pokemon,
  isFaceDown = false,
  onClick,
  onDoubleClick,
  isSelectable = false,
  isSelected = false,
  isHighlightable = false,
  isTarget = false,
  highlightType,
  className = '',
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Get card image URL from card data if available, otherwise construct from API
  const imageUrl = card?.imageUrl || `${API_BASE_URL}/cards/${cardId}/image`;
  
  // Reset image state when card or imageUrl changes
  useEffect(() => {
    setImageLoaded(false);
    setImageError(false);
  }, [card?.imageUrl, imageUrl]);
  
  // Debug logging removed for production

  const getStatusEffectColor = (status: StatusEffect): string => {
    switch (status) {
      case StatusEffect.POISONED:
        return 'bg-purple-500';
      case StatusEffect.BURNED:
        return 'bg-orange-500';
      case StatusEffect.PARALYZED:
        return 'bg-yellow-500';
      case StatusEffect.CONFUSED:
        return 'bg-pink-500';
      case StatusEffect.ASLEEP:
        return 'bg-blue-500';
      default:
        return '';
    }
  };

  const getStatusEffectIcon = (status: StatusEffect): string => {
    switch (status) {
      case StatusEffect.POISONED:
        return '💜';
      case StatusEffect.BURNED:
        return '🔥';
      case StatusEffect.PARALYZED:
        return '⚡';
      case StatusEffect.CONFUSED:
        return '🌀';
      case StatusEffect.ASLEEP:
        return '😴';
      default:
        return '';
    }
  };

  const handleClick = () => {
    if (isSelectable && onClick) {
      onClick();
    }
  };

  const handleDoubleClick = () => {
    if (!isFaceDown && onDoubleClick) {
      onDoubleClick();
    }
  };

  // Determine highlight styling
  const getHighlightClasses = (): string => {
    if (isSelected) {
      return 'border-blue-500 ring-4 ring-blue-300 ring-opacity-75';
    }
    if (isHighlightable || isTarget) {
      return 'border-green-500 ring-4 ring-green-300 ring-opacity-75 shadow-green-200';
    }
    if (highlightType === 'DISABLED') {
      return 'border-gray-300 opacity-50';
    }
    return 'border-gray-300';
  };

  return (
    <div
      className={`
        relative bg-white rounded-lg border-2 shadow-md transition-all duration-200
        ${isSelectable || isHighlightable ? 'cursor-pointer hover:scale-105 hover:shadow-xl' : ''}
        ${!isFaceDown && onDoubleClick ? 'cursor-pointer' : ''}
        ${getHighlightClasses()}
        ${className}
      `}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      role={isSelectable || isHighlightable || onDoubleClick ? 'button' : undefined}
      tabIndex={isSelectable || isHighlightable || onDoubleClick ? 0 : undefined}
      title={!isFaceDown && onDoubleClick ? 'Double-click to view details' : undefined}
    >
      {isFaceDown ? (
        // Face-down card (opponent hand) - show card back image
        <div className="relative w-full h-full aspect-[3/4] rounded-lg overflow-hidden">
          <img
            src={CARD_BACK_IMAGE_URL}
            alt="Card Back"
            className="w-full h-full object-cover"
            style={{ transform: 'scaleX(1)' }}
            onError={(e) => {
              // Fallback to gradient if image fails to load
              const target = e.currentTarget;
              target.style.display = 'none';
              const fallback = target.parentElement?.querySelector('.card-back-fallback');
              if (fallback) {
                (fallback as HTMLElement).style.display = 'flex';
              }
            }}
          />
          <div className="card-back-fallback absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center" style={{ display: 'none' }}>
            <div className="text-white text-2xl font-bold">?</div>
          </div>
        </div>
      ) : (
        <>
          {/* Card Image */}
          <div className="relative w-full aspect-[3/4] bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-lg overflow-hidden">
            {!imageLoaded && !imageError && imageUrl && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-pulse flex space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                </div>
              </div>
            )}

            {(!imageUrl || imageError) ? (
              <div className="flex flex-col items-center justify-center p-4 text-gray-400 h-full">
                <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <p className="text-xs text-center">{card?.name || 'Card'}</p>
                {!card && (
                  <p className="text-xs text-center mt-1 text-gray-300">No card data</p>
                )}
              </div>
            ) : (
              <img
                src={imageUrl}
                alt={card?.name || 'Card'}
                className={`w-full h-full object-contain transition-opacity duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => {
                  setImageLoaded(true);
                  setImageError(false);
                }}
                onError={() => {
                  setImageError(true);
                  setImageLoaded(false);
                }}
                loading="lazy"
              />
            )}

            {/* Status Effect Badge */}
            {pokemon && pokemon.statusEffect !== StatusEffect.NONE && (
              <div
                className={`absolute top-1 left-1 px-2 py-1 rounded-full text-xs font-bold text-white ${getStatusEffectColor(
                  pokemon.statusEffect
                )} shadow-lg`}
                title={pokemon.statusEffect}
              >
                {getStatusEffectIcon(pokemon.statusEffect)}
              </div>
            )}

            {/* HP Bar */}
            {pokemon && (
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs px-2 py-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold">
                    HP: {pokemon.currentHp}/{pokemon.maxHp}
                  </span>
                  {pokemon.damageCounters > 0 && (
                    <span className="text-red-300">-{pokemon.damageCounters * 10}</span>
                  )}
                </div>
                {/* HP Bar */}
                <div className="w-full bg-gray-700 rounded-full h-1 mt-1">
                  <div
                    className="bg-red-500 h-1 rounded-full transition-all duration-300"
                    style={{
                      width: `${(pokemon.currentHp / pokemon.maxHp) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Energy Count */}
            {pokemon && pokemon.attachedEnergy.length > 0 && (
              <div className="absolute top-1 right-1 flex gap-1">
                {pokemon.attachedEnergy.slice(0, 3).map((energy, index) => (
                  <div
                    key={index}
                    className="w-4 h-4 rounded-full bg-yellow-400 border border-yellow-600"
                    title="Energy"
                  />
                ))}
                {pokemon.attachedEnergy.length > 3 && (
                  <div className="w-4 h-4 rounded-full bg-gray-600 text-white text-xs flex items-center justify-center font-bold">
                    +{pokemon.attachedEnergy.length - 3}
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default GameCard;

