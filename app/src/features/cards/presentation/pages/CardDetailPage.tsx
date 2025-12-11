/**
 * OpenTCG Frontend - Card Detail Page
 * Displays detailed information about a specific trading card
 */

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePreviewCardDetails } from '../../application/hooks';

export const CardDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { cardId } = useParams<{ cardId: string }>();

  // Parse cardId to extract components
  // Format: {author}-{setName}-v{version}-{cardName}--{cardNumber}
  // Example: pokemon-base-set-v1.0-pikachu--58
  const parseCardId = (id: string) => {
    if (!id) return null;

    // Find the version marker
    const versionMatch = id.match(/-v(\d+\.\d+)/);
    if (!versionMatch) return null;

    const version = versionMatch[1];
    const versionIndex = id.indexOf(`-v${version}`);

    // Extract author-setName (everything before -v)
    const authorSetPart = id.substring(0, versionIndex);
    
    // Extract author (first part before first dash)
    const firstDashIndex = authorSetPart.indexOf('-');
    const author = authorSetPart.substring(0, firstDashIndex);
    const setName = authorSetPart.substring(firstDashIndex + 1);

    // Extract card number (after the last --)
    const lastDoubleDash = id.lastIndexOf('--');
    const cardNumber = lastDoubleDash !== -1 ? id.substring(lastDoubleDash + 2) : '';

    return { author, setName, version, cardNumber };
  };

  const parsedData = cardId ? parseCardId(cardId) : null;

  // Fetch card details using preview endpoint
  const { data: card, isLoading, error } = usePreviewCardDetails(
    parsedData?.author || '',
    parsedData?.setName || '',
    parsedData?.version || '',
    parsedData?.cardNumber || ''
  );

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Skeleton */}
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="aspect-[3/4] bg-gray-200 rounded-lg"></div>
                <div className="space-y-4">
                  <div className="h-10 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-32 bg-gray-200 rounded"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !card) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-4 font-medium"
            >
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </button>

            <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
              <svg className="w-16 h-16 text-red-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h2 className="text-2xl font-bold text-red-900 mb-2">Card Not Found</h2>
              <p className="text-red-700 mb-4">{error?.message || 'Unable to load card details'}</p>
              <button
                onClick={() => navigate(-1)}
                className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get rarity color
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

  // Format rarity text
  const formatRarity = (rarity?: string) => {
    if (!rarity) return 'Common';
    return rarity
      .split('_')
      .map(word => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  // Format energy type
  const formatEnergyType = (type: string) => {
    return type.charAt(0) + type.slice(1).toLowerCase();
  };

  return (
    <div className="min-h-screen bg-gray-50">
    <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium transition-colors"
          >
            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
      </button>

          {/* Main content grid */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left column - Card image */}
            <div className="sticky top-8 self-start">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <img
                  src={card.imageUrl}
                  alt={card.name}
                  className="w-full rounded-lg"
                />
              </div>
            </div>

            {/* Right column - Card details */}
            <div className="space-y-6">
              {/* Header */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">{card.name}</h1>
                    <p className="text-gray-600">
                      {card.setName} • #{card.cardNumber}
                    </p>
                  </div>
                  <div className={`${getRarityColor(card.rarity)} text-white px-3 py-1 rounded-full text-sm font-semibold`}>
                    {formatRarity(card.rarity)}
                  </div>
                </div>

                {/* Basic info grid */}
                <div className="grid grid-cols-2 gap-4">
                  {card.cardType && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Card Type</p>
                      <p className="font-semibold">{card.cardType}</p>
                    </div>
                  )}
                  {card.pokemonType && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Pokémon Type</p>
                      <p className="font-semibold">{card.pokemonType}</p>
                    </div>
                  )}
                  {card.hp && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">HP</p>
                      <p className="font-semibold text-red-600 text-xl">{card.hp}</p>
                    </div>
                  )}
                  {card.stage && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Stage</p>
                      <p className="font-semibold">{card.stage}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Attacks */}
              {card.attacks && card.attacks.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Attacks</h2>
                  <div className="space-y-4">
                    {card.attacks.map((attack, index) => (
                      <div key={index} className="border-l-4 border-blue-500 pl-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{attack.name}</h3>
                            <div className="flex gap-1 mt-1">
                              {attack.energyCost.map((energy, i) => (
                                <span
                                  key={i}
                                  className="inline-block px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded"
                                >
                                  {formatEnergyType(energy)}
                                </span>
                              ))}
                            </div>
                          </div>
                          {attack.damage && (
                            <span className="text-2xl font-bold text-red-600">{attack.damage}</span>
                          )}
                        </div>
                        {attack.text && (
                          <p className="text-gray-700 text-sm">{attack.text}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ability */}
              {card.ability && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Ability</h2>
                  <div className="border-l-4 border-purple-500 pl-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold text-lg mb-1">{card.ability.name}</h3>
                      <span className="text-xs font-semibold text-purple-700 bg-purple-200 px-2 py-1 rounded">
                        {card.ability.activationType === 'PASSIVE' && 'Passive'}
                        {card.ability.activationType === 'TRIGGERED' && 'Triggered'}
                        {card.ability.activationType === 'ACTIVATED' && 'Activated'}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm mb-2">{card.ability.text}</p>
                    {/* Show trigger event for TRIGGERED abilities */}
                    {card.ability.activationType === 'TRIGGERED' && card.ability.triggerEvent && (
                      <div className="mt-2 text-xs text-purple-700">
                        <span className="font-semibold">Triggers:</span>{' '}
                        <span className="italic">
                          {card.ability.triggerEvent
                            .split('_')
                            .map(word => word.charAt(0) + word.slice(1).toLowerCase())
                            .join(' ')}
                        </span>
                      </div>
                    )}
                    {/* Show usage limit for ACTIVATED abilities */}
                    {card.ability.activationType === 'ACTIVATED' && card.ability.usageLimit && (
                      <div className="mt-2 text-xs text-purple-700">
                        <span className="font-semibold">Usage:</span>{' '}
                        <span className="italic">
                          {card.ability.usageLimit === 'ONCE_PER_TURN' && 'Once per turn'}
                          {card.ability.usageLimit === 'ONCE_PER_GAME' && 'Once per game'}
                          {card.ability.usageLimit === 'UNLIMITED' && 'Unlimited'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Weakness, Resistance, Retreat Cost */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Stats</h2>
                <div className="grid grid-cols-3 gap-4">
                  {card.weakness && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Weakness</p>
                      <p className="font-semibold">
                        {card.weakness.type} {card.weakness.modifier}
                      </p>
                    </div>
                  )}
                  {card.resistance && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Resistance</p>
                      <p className="font-semibold">
                        {card.resistance.type} {card.resistance.modifier}
                      </p>
                    </div>
                  )}
                  {card.retreatCost !== undefined && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Retreat Cost</p>
                      <p className="font-semibold">{card.retreatCost}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {card.description && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
                  <p className="text-gray-700 italic">{card.description}</p>
                </div>
              )}

              {/* Metadata */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Card Info</h2>
                <div className="space-y-2 text-sm">
                  {card.artist && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Artist:</span>
                      <span className="font-medium">{card.artist}</span>
                    </div>
                  )}
                  {card.pokemonNumber && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Pokémon #:</span>
                      <span className="font-medium">{card.pokemonNumber}</span>
                    </div>
                  )}
                  {card.evolvesFrom && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Evolves From:</span>
                      <span className="font-medium">{card.evolvesFrom}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Card ID:</span>
                    <span className="font-mono text-xs">{card.cardId}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardDetailPage;
