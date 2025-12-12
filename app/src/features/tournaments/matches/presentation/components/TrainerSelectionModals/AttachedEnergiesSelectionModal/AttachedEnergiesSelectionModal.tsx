/**
 * OpenTCG Frontend - Attached Energies Selection Modal
 * Modal for selecting energy cards attached to Pokemon
 */

import React, { useState } from 'react';
import {
  PlayerState,
  OpponentState,
  PokemonPosition,
  PlayerIdentifier,
} from '../../../../domain/types/match.types';
import { CardSummary } from '../../../../../../../types';
import { GameCard } from '../../GameCard';
import { useMatchContext } from '../../../../application/state/MatchContext';

interface AttachedEnergiesSelectionModalProps {
  isOpen: boolean;
  targetPlayer: PlayerIdentifier;
  targetPokemon?: PokemonPosition; // If specified, only show energies from this Pokemon
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  onSelect: (energyCardId: string) => void;
  onClose?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
  title?: string;
  description?: string;
  allowMultiple?: boolean;
  maxSelections?: number;
}

export const AttachedEnergiesSelectionModal: React.FC<
  AttachedEnergiesSelectionModalProps
> = ({
  isOpen,
  targetPlayer,
  targetPokemon,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  onSelect,
  onClose,
  onCardDoubleClick,
  title = 'Select Energy Card',
  description = 'Choose an energy card to target',
  allowMultiple = false,
  maxSelections = 1,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [selectedEnergies, setSelectedEnergies] = useState<Set<string>>(
    new Set()
  );

  if (!isOpen || !currentPlayerIdentifier) {
    return null;
  }

  // Determine if we're targeting the current player or opponent
  const isTargetingCurrentPlayer = targetPlayer === currentPlayerIdentifier;
  
  // Use the correct state based on whether we're targeting current player or opponent
  const stateToUse = isTargetingCurrentPlayer ? playerState : opponentState;
  const cardsToUse = isTargetingCurrentPlayer ? playerCards : opponentCards;

  if (!stateToUse) {
    return null;
  }

  // Collect all attached energies
  const energyOptions: Array<{
    cardId: string;
    pokemonPosition: PokemonPosition;
    pokemonInstanceId: string;
  }> = [];

  // If targetPokemon is specified, only get energies from that Pokemon
  if (targetPokemon) {
    if (targetPokemon === PokemonPosition.ACTIVE && stateToUse.activePokemon) {
      stateToUse.activePokemon.attachedEnergy.forEach((energyCardId) => {
        energyOptions.push({
          cardId: energyCardId,
          pokemonPosition: PokemonPosition.ACTIVE,
          pokemonInstanceId: stateToUse.activePokemon!.instanceId,
        });
      });
    } else if (stateToUse.bench) {
      const benchPokemon = stateToUse.bench.find(
        (p) => p.position === targetPokemon
      );
      if (benchPokemon) {
        benchPokemon.attachedEnergy.forEach((energyCardId) => {
          energyOptions.push({
            cardId: energyCardId,
            pokemonPosition: targetPokemon,
            pokemonInstanceId: benchPokemon.instanceId,
          });
        });
      }
    }
  } else {
    // Get energies from all Pokemon
    if (stateToUse.activePokemon) {
      stateToUse.activePokemon.attachedEnergy.forEach((energyCardId) => {
        energyOptions.push({
          cardId: energyCardId,
          pokemonPosition: PokemonPosition.ACTIVE,
          pokemonInstanceId: stateToUse.activePokemon!.instanceId,
        });
      });
    }

    if (stateToUse.bench) {
      stateToUse.bench.forEach((pokemon) => {
        pokemon.attachedEnergy.forEach((energyCardId) => {
          energyOptions.push({
            cardId: energyCardId,
            pokemonPosition: pokemon.position,
            pokemonInstanceId: pokemon.instanceId,
          });
        });
      });
    }
  }

  const handleEnergyClick = (energyCardId: string) => {
    if (allowMultiple) {
      const newSelection = new Set(selectedEnergies);
      if (newSelection.has(energyCardId)) {
        newSelection.delete(energyCardId);
      } else {
        if (newSelection.size < maxSelections) {
          newSelection.add(energyCardId);
        }
      }
      setSelectedEnergies(newSelection);
    } else {
      onSelect(energyCardId);
      // Don't auto-close for single selections - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
  };

  const handleConfirm = () => {
    if (selectedEnergies.size > 0) {
      selectedEnergies.forEach((energyCardId) => {
        onSelect(energyCardId);
      });
      // Don't auto-close - let the router handle the transition to next modal
      // The router will move to the next selection automatically
    }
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

        {energyOptions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No energy cards attached to Pokemon
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
              {energyOptions.map((energy, index) => {
                const card = cardsToUse?.get(energy.cardId);
                const selected = selectedEnergies.has(energy.cardId);

                return (
                  <button
                    key={`${energy.cardId}-${index}`}
                    onClick={() => handleEnergyClick(energy.cardId)}
                    className={`
                      flex flex-col items-center p-3 border-2 rounded-lg transition-all
                      ${
                        selected
                          ? 'border-blue-500 bg-blue-50 scale-105'
                          : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                      }
                    `}
                    disabled={
                      allowMultiple &&
                      !selected &&
                      selectedEnergies.size >= maxSelections
                    }
                  >
                    <div className="w-24 h-32 mb-2">
                      <GameCard
                        cardId={energy.cardId}
                        card={card}
                        isFaceDown={false}
                        onDoubleClick={onCardDoubleClick ? () => onCardDoubleClick(energy.cardId) : undefined}
                      />
                    </div>
                    <div className="text-xs text-center text-gray-600">
                      {energy.pokemonPosition === PokemonPosition.ACTIVE
                        ? 'Active'
                        : `Bench ${energy.pokemonPosition.replace('BENCH_', '')}`}
                    </div>
                  </button>
                );
              })}
            </div>

            {allowMultiple && (
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Selected: {selectedEnergies.size} / {maxSelections}
                </div>
                <button
                  onClick={handleConfirm}
                  disabled={selectedEnergies.size === 0}
                  className={`
                    px-6 py-2 rounded-lg font-medium transition-colors
                    ${
                      selectedEnergies.size > 0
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

export default AttachedEnergiesSelectionModal;
