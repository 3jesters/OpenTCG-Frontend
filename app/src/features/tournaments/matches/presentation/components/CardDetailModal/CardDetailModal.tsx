/**
 * OpenTCG Frontend - Card Detail Modal
 * Displays full card details in a modal overlay
 */

import React, { useEffect } from 'react';
import { CardDetail } from '../../../../../../types';
import { ColorMap } from '../../../../../../shared/types/common.types';

interface CardDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: CardDetail | null;
}

/**
 * Get rarity color for badge
 */
const getRarityColor = (rarity?: string) => {
  switch (rarity) {
    case 'RARE_HOLO':
    case 'RARE_HOLO_EX':
    case 'RARE_HOLO_GX':
    case 'RARE_HOLO_V':
    case 'RARE_HOLO_VMAX':
      return 'bg-gradient-to-r from-purple-500 to-pink-500';
    case 'RARE':
    case 'RARE_ULTRA':
      return 'bg-gradient-to-r from-yellow-500 to-orange-500';
    case 'UNCOMMON':
      return 'bg-gradient-to-r from-gray-500 to-gray-600';
    default:
      return 'bg-gray-400';
  }
};

/**
 * Format rarity text for display
 */
const formatRarity = (rarity?: string) => {
  if (!rarity) return 'Common';
  return rarity
    .split('_')
    .map(word => word.charAt(0) + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Format energy type for display
 */
const formatEnergyType = (type: string) => {
  return type.charAt(0) + type.slice(1).toLowerCase();
};

/**
 * Get Pokemon type color
 */
const getPokemonTypeColor = (type?: string) => {
  if (!type) return 'bg-gray-500';
  const colors: ColorMap = {
    GRASS: 'bg-green-500',
    FIRE: 'bg-red-500',
    WATER: 'bg-blue-500',
    LIGHTNING: 'bg-yellow-500',
    PSYCHIC: 'bg-purple-500',
    FIGHTING: 'bg-orange-600',
    DARKNESS: 'bg-gray-800',
    METAL: 'bg-gray-400',
    FAIRY: 'bg-pink-300',
    DRAGON: 'bg-indigo-600',
    COLORLESS: 'bg-gray-300',
  };
  return colors[type] || 'bg-gray-500';
};

export const CardDetailModal: React.FC<CardDetailModalProps> = ({
  isOpen,
  onClose,
  card,
}) => {
  // Handle ESC key to close modal
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !card) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      onClick={handleBackdropClick}
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black bg-opacity-75 transition-opacity"></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 text-gray-400 hover:text-gray-600 transition-colors bg-white rounded-full p-2 shadow-md"
            aria-label="Close"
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

          {/* Content */}
          <div className="grid md:grid-cols-2 gap-6 p-6">
            {/* Left column - Card image */}
            <div className="sticky top-6 self-start">
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  className="w-full"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="600"%3E%3Crect fill="%23ddd" width="400" height="600"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999"%3ECard Image%3C/text%3E%3C/svg%3E';
                  }}
                />
              </div>
            </div>

            {/* Right column - Card details */}
            <div className="space-y-4">
              {/* Header */}
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold text-gray-900 mb-1">{card.name}</h2>
                    <p className="text-gray-600 text-sm">
                      {card.setName} • #{card.cardNumber}
                      {card.pokemonNumber && ` • ${card.pokemonNumber}`}
                    </p>
                  </div>
                  <div className={`${getRarityColor(card.rarity)} text-white px-3 py-1 rounded-full text-xs font-semibold ml-4`}>
                    {formatRarity(card.rarity)}
                  </div>
                </div>

                {/* Basic info */}
                <div className="grid grid-cols-2 gap-3 mt-4">
                  {card.cardType && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Card Type</p>
                      <p className="font-semibold text-sm">{card.cardType}</p>
                    </div>
                  )}
                  {card.pokemonType && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Type</p>
                      <span className={`inline-block px-2 py-1 rounded text-white text-xs font-semibold ${getPokemonTypeColor(card.pokemonType)}`}>
                        {formatEnergyType(card.pokemonType)}
                      </span>
                    </div>
                  )}
                  {card.hp !== undefined && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">HP</p>
                      <p className="font-bold text-red-600 text-lg">{card.hp}</p>
                    </div>
                  )}
                  {card.stage && (
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500 mb-1">Stage</p>
                      <p className="font-semibold text-sm">{card.stage.replace('_', ' ')}</p>
                    </div>
                  )}
                  {card.evolvesFrom && (
                    <div className="bg-gray-50 rounded-lg p-3 col-span-2">
                      <p className="text-xs text-gray-500 mb-1">Evolves From</p>
                      <p className="font-semibold text-sm">{card.evolvesFrom}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {card.description && (
                <div className="bg-blue-50 rounded-lg p-4 border-l-4 border-blue-500">
                  <p className="text-sm text-gray-700 italic">{card.description}</p>
                </div>
              )}

              {/* Ability */}
              {card.ability && (
                <div className="bg-purple-50 rounded-lg p-4 border-l-4 border-purple-500">
                  <h3 className="font-bold text-lg text-purple-900 mb-2">{card.ability.name}</h3>
                  <p className="text-sm text-gray-700">{card.ability.text}</p>
                </div>
              )}

              {/* Attacks */}
              {card.attacks && card.attacks.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-bold text-xl text-gray-900 mb-3">Attacks</h3>
                  <div className="space-y-3">
                    {card.attacks.map((attack, index) => (
                      <div key={index} className="bg-white rounded-lg p-3 border-l-4 border-blue-500">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h4 className="font-bold text-base mb-1">{attack.name}</h4>
                            {attack.energyCost && attack.energyCost.length > 0 && (
                              <div className="flex gap-1 flex-wrap">
                                {attack.energyCost.map((energy, i) => (
                                  <span
                                    key={i}
                                    className={`inline-block px-2 py-0.5 rounded text-white text-xs font-semibold ${getPokemonTypeColor(energy)}`}
                                  >
                                    {formatEnergyType(energy)}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          {attack.damage && (
                            <span className="text-2xl font-bold text-red-600 ml-2">{attack.damage}</span>
                          )}
                        </div>
                        {attack.text && (
                          <p className="text-sm text-gray-700 mt-2">{attack.text}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Weakness & Resistance */}
              {(card.weakness || card.resistance || card.retreatCost !== undefined) && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-bold text-lg text-gray-900 mb-3">Battle Info</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {card.weakness && (
                      <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                        <p className="text-xs text-gray-600 mb-1">Weakness</p>
                        <div className="flex items-center gap-1">
                          <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${getPokemonTypeColor(card.weakness.type)}`}>
                            {formatEnergyType(card.weakness.type)}
                          </span>
                          <span className="text-sm font-bold text-red-600">{card.weakness.modifier}</span>
                        </div>
                      </div>
                    )}
                    {card.resistance && (
                      <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                        <p className="text-xs text-gray-600 mb-1">Resistance</p>
                        <div className="flex items-center gap-1">
                          <span className={`px-2 py-1 rounded text-white text-xs font-semibold ${getPokemonTypeColor(card.resistance.type)}`}>
                            {formatEnergyType(card.resistance.type)}
                          </span>
                          <span className="text-sm font-bold text-blue-600">{card.resistance.modifier}</span>
                        </div>
                      </div>
                    )}
                    {card.retreatCost !== undefined && (
                      <div className="bg-gray-100 rounded-lg p-3 border border-gray-300">
                        <p className="text-xs text-gray-600 mb-1">Retreat Cost</p>
                        <p className="text-lg font-bold text-gray-700">{card.retreatCost}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Trainer/Energy specific info */}
              {card.trainerType && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Trainer Type</p>
                  <p className="font-semibold">{card.trainerType}</p>
                </div>
              )}

              {card.energyType && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">Energy Type</p>
                  <p className="font-semibold">{card.energyType}</p>
                </div>
              )}

              {/* Artist */}
              {card.artist && (
                <div className="text-center text-xs text-gray-500 pt-2 border-t border-gray-200">
                  <p>Illustrated by {card.artist}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardDetailModal;

