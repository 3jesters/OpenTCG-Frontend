/**
 * OpenTCG Frontend - Active Pokemon Selection Modal
 * Modal for selecting an active Pokemon from bench after a knockout
 */

import React from 'react';
import { PokemonInPlay, PlayerIdentifier, StatusEffect } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameCard } from '../GameCard';
import { StatusEffectIndicator } from '../StatusEffectIndicator';

interface ActivePokemonSelectionModalProps {
  isOpen: boolean;
  benchPokemon: PokemonInPlay[];
  playerCards?: Map<string, CardSummary>;
  playersRequiringSelection?: PlayerIdentifier[];
  myPlayerIdentifier?: PlayerIdentifier | null;
  onSelectPokemon: (cardId: string) => void;
  onClose?: () => void;
}

export const ActivePokemonSelectionModal: React.FC<ActivePokemonSelectionModalProps> = ({
  isOpen,
  benchPokemon,
  playerCards,
  playersRequiringSelection = [],
  myPlayerIdentifier,
  onSelectPokemon,
  onClose: _onClose, // Intentionally unused - selection is required, no close button
}) => {
  if (!isOpen) {
    return null;
  }

  // Check if this is a double knockout scenario
  const isDoubleKnockout = playersRequiringSelection.length > 1;
  const needsMySelection = myPlayerIdentifier && playersRequiringSelection.includes(myPlayerIdentifier);

  // If player needs to select but has no bench Pokemon, they can't select (shouldn't happen, but handle gracefully)
  if (needsMySelection && benchPokemon.length === 0) {
    return null;
  }

  // Determine message based on scenario
  const title = 'Select Active Pokemon';
  let message = 'Choose a Pokemon from your bench to become your active Pokemon.';
  
  if (isDoubleKnockout) {
    message = 'Both players must select an active Pokemon. Choose yours now.';
  } else if (!needsMySelection) {
    message = 'Waiting for opponent to select their active Pokemon...';
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">
            {title}
          </h3>
          {/* Disable close button - selection is required */}
        </div>
        
        <p className="text-gray-600 mb-6">
          {message}
        </p>

        {/* Show waiting state if opponent needs to select */}
        {!needsMySelection && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-3"></div>
              <p className="text-blue-800 font-semibold">
                Waiting for opponent to select active Pokemon...
              </p>
            </div>
          </div>
        )}

        {/* Bench Pokemon grid */}
        {needsMySelection && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {benchPokemon.map((pokemon) => {
              const card = playerCards?.get(pokemon.cardId);
              const energyCount = pokemon.attachedEnergy?.length || 0;
              
              return (
                <button
                  key={pokemon.instanceId}
                  onClick={() => onSelectPokemon(pokemon.cardId)}
                  className="flex flex-col items-center p-4 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all transform hover:scale-105"
                >
                  {/* Card Image */}
                  <div className="w-32 h-44 mb-2 relative">
                    <GameCard
                      cardId={pokemon.cardId}
                      card={card}
                      pokemon={pokemon}
                      isSelectable={true}
                    />
                    {/* Status Effect Overlay */}
                    {pokemon.statusEffect && pokemon.statusEffect !== StatusEffect.NONE && (
                      <div className="absolute top-0 right-0">
                        <StatusEffectIndicator 
                          statusEffect={pokemon.statusEffect} 
                          poisonDamageAmount={pokemon.poisonDamageAmount}
                        />
                      </div>
                    )}
                  </div>

                  {/* Pokemon Info */}
                  <div className="w-full text-center">
                    <p className="font-semibold text-gray-800 mb-1">
                      {card?.name || pokemon.cardId}
                    </p>
                    
                    {/* HP Display */}
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <span className="text-sm text-gray-600">HP:</span>
                      <span className="text-sm font-bold text-gray-800">
                        {pokemon.currentHp} / {pokemon.maxHp}
                      </span>
                    </div>

                    {/* Energy Count */}
                    {energyCount > 0 && (
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <span className="text-xs text-gray-600">Energy:</span>
                        <span className="text-xs font-semibold text-blue-600">
                          {energyCount}
                        </span>
                      </div>
                    )}

                    {/* Evolution Indicator */}
                    {card?.evolvesFrom && (
                      <div className="text-xs text-gray-500 mt-1">
                        Evolved
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Instructions */}
        {needsMySelection && (
          <div className="text-center text-sm text-gray-500">
            Click on a Pokemon card to select it as your active Pokemon
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivePokemonSelectionModal;

