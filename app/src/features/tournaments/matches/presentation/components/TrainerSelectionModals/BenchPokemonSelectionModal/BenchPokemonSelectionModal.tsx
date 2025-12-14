/**
 * OpenTCG Frontend - Bench Pokemon Selection Modal
 * Modal for selecting bench or active Pokemon for trainer card effects
 */

import React, { useState, useMemo } from 'react';
import {
  PlayerState,
  OpponentState,
  PokemonPosition,
  PlayerIdentifier,
} from '../../../../domain/types/match.types';
import { CardSummary, TrainerTarget } from '../../../../../../../types';
import { GameCard } from '../../GameCard';
import { useMatchContext } from '../../../../application/state/MatchContext';

interface BenchPokemonSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onSelect: (pokemon: { instanceId: string; position: PokemonPosition } | Array<{ instanceId: string; position: PokemonPosition }>) => void;
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
  title?: string;
  description?: string;
  allowMultiple?: boolean;
  maxSelections?: number;
  target?: TrainerTarget; // Filter which Pokémon to show based on TrainerTarget enum
}

export const BenchPokemonSelectionModal: React.FC<
  BenchPokemonSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  onSelect,
  onClose,
  onCardDoubleClick,
  title = 'Select Pokemon',
  description = 'Choose a Pokemon to target',
  allowMultiple = false,
  maxSelections = 1,
  target,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [selectedPokemon, setSelectedPokemon] = useState<
    Set<{ instanceId: string; position: PokemonPosition }>
  >(new Set());

  // Determine if we're targeting the current player or opponent
  const isTargetingCurrentPlayer = currentPlayerIdentifier ? targetPlayer === currentPlayerIdentifier : false;
  
  // Use the correct state based on whether we're targeting current player or opponent
  const stateToUse = isTargetingCurrentPlayer ? playerState : opponentState;
  const cardsToUse = isTargetingCurrentPlayer ? playerCards : opponentCards;

  // Filter Pokémon based on TrainerTarget enum
  // This hook must be called before any early returns
  const pokemonOptions = useMemo(() => {
  if (!stateToUse) {
      return [];
  }

    const options: Array<{
    instanceId: string;
    position: PokemonPosition;
    cardId: string;
    currentHp: number;
    maxHp: number;
    statusEffect: string;
    attachedEnergy: string[];
  }> = [];

    // Determine what to show based on target enum
    const showActive = !target || 
      target === TrainerTarget.ALL_YOURS || 
      target === TrainerTarget.ALL_OPPONENTS ||
      target === TrainerTarget.ACTIVE_YOURS;

    const showBench = !target || 
      target === TrainerTarget.ALL_YOURS || 
      target === TrainerTarget.ALL_OPPONENTS ||
      target === TrainerTarget.BENCHED_YOURS ||
      target === TrainerTarget.BENCHED_OPPONENTS;

    // Add active Pokemon if allowed
    if (showActive && stateToUse.activePokemon) {
      options.push({
      instanceId: stateToUse.activePokemon.instanceId,
      position: PokemonPosition.ACTIVE,
      cardId: stateToUse.activePokemon.cardId,
      currentHp: stateToUse.activePokemon.currentHp,
      maxHp: stateToUse.activePokemon.maxHp,
      statusEffect: stateToUse.activePokemon.statusEffect,
      attachedEnergy: stateToUse.activePokemon.attachedEnergy,
    });
  }

    // Add bench Pokemon if allowed
    if (showBench && stateToUse.bench) {
    stateToUse.bench.forEach((pokemon) => {
        options.push({
        instanceId: pokemon.instanceId,
        position: pokemon.position,
        cardId: pokemon.cardId,
        currentHp: pokemon.currentHp,
        maxHp: pokemon.maxHp,
        statusEffect: pokemon.statusEffect,
        attachedEnergy: pokemon.attachedEnergy,
      });
    });
    }

    return options;
  }, [stateToUse, target]);

  if (!isOpen || !currentPlayerIdentifier) {
    return null;
  }

  if (!stateToUse) {
    return null;
  }

  const handlePokemonClick = (
    instanceId: string,
    position: PokemonPosition
  ) => {
    const newSelection = new Set(selectedPokemon);
    const key = `${instanceId}-${position}`;
    const existing = Array.from(newSelection).find(
      (p) => `${p.instanceId}-${p.position}` === key
    );

    if (existing) {
      newSelection.delete(existing);
    } else {
      if (newSelection.size < maxSelections) {
        newSelection.add({ instanceId, position });
      }
    }
    setSelectedPokemon(newSelection);
  };

  const handleConfirm = () => {
    if (selectedPokemon.size > 0) {
      const pokemonArray = Array.from(selectedPokemon);
      onSelect(pokemonArray);
      // Don't auto-close - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
  };

  const isSelected = (instanceId: string, position: PokemonPosition) => {
    return Array.from(selectedPokemon).some(
      (p) => p.instanceId === instanceId && p.position === position
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              aria-label="Close"
            >
              ×
            </button>
          )}
        </div>

        <p className="text-gray-600 mb-6">{description}</p>

        {pokemonOptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No Pokemon available to select
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {pokemonOptions.map((pokemon) => {
                const card = cardsToUse?.get(pokemon.cardId);
                const selected = isSelected(pokemon.instanceId, pokemon.position);

                return (
                  <button
                    key={`${pokemon.instanceId}-${pokemon.position}`}
                    onClick={() => {
                      if (allowMultiple) {
                        handlePokemonClick(pokemon.instanceId, pokemon.position);
                      } else {
                        onSelect({ instanceId: pokemon.instanceId, position: pokemon.position });
                        // Don't auto-close for single selections - let the router handle the transition to next modal
                        // The router will move to the next selection automatically
                      }
                    }}
                    className={`
                      flex flex-col items-center p-4 border-2 rounded-lg transition-all
                      ${
                        selected
                          ? 'border-blue-500 bg-blue-50 scale-105'
                          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                      }
                    `}
                    disabled={allowMultiple && !selected && selectedPokemon.size >= maxSelections}
                  >
                    <div className="w-32 h-44 mb-2">
                      <GameCard
                        cardId={pokemon.cardId}
                        card={card}
                        isFaceDown={false}
                        onDoubleClick={onCardDoubleClick ? () => onCardDoubleClick(pokemon.cardId) : undefined}
                      />
                    </div>
                    <div className="text-center w-full">
                      <div className="text-sm font-semibold text-gray-700">
                        {pokemon.position === PokemonPosition.ACTIVE
                          ? 'Active'
                          : `Bench ${pokemon.position.replace('BENCH_', '')}`}
                      </div>
                      <div className="text-xs text-red-600 font-semibold">
                        HP: {pokemon.currentHp}/{pokemon.maxHp}
                      </div>
                      {pokemon.statusEffect !== 'NONE' && (
                        <div className="text-xs text-orange-600">
                          {pokemon.statusEffect}
                        </div>
                      )}
                      {pokemon.attachedEnergy.length > 0 && (
                        <div className="text-xs text-blue-600">
                          Energy: {pokemon.attachedEnergy.length}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {allowMultiple && (
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Selected: {selectedPokemon.size} / {maxSelections}
                </div>
                <button
                  onClick={handleConfirm}
                  disabled={selectedPokemon.size === 0}
                  className={`
                    px-6 py-2 rounded-lg font-medium transition-colors
                    ${
                      selectedPokemon.size > 0
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }
                  `}
                >
                  Confirm Selection
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BenchPokemonSelectionModal;
