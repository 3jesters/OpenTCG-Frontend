/**
 * OpenTCG Frontend - Select Bench Pokemon State Component
 * Allows playing Pokemon to bench and completing initial setup
 */

import React from 'react';
import { MatchStateResponse, PlayerActionType, PokemonPosition } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { CardType } from '../../../../../../types/enums';
import { GameBoard } from '../GameBoard';
import { ActionData } from '../../../../../../shared/types/common.types';

interface SelectBenchPokemonStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  selectedCardInstance?: string | null;
  highlightableTargets?: string[];
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  onTargetClick?: (instanceKey: string) => void;
  onAction?: (actionType: string, actionData: ActionData) => void;
}

export const SelectBenchPokemonState: React.FC<SelectBenchPokemonStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  selectedCardInstance,
  highlightableTargets,
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
  onAction,
}) => {
  const benchCount = matchState.playerState.bench.length;
  const maxBench = 5;
  const canPlayPokemon = matchState.availableActions.includes(PlayerActionType.PLAY_POKEMON);
  const canCompleteSetup = matchState.availableActions.includes(PlayerActionType.COMPLETE_INITIAL_SETUP);
  const prizeCardsRemaining = matchState.playerState.prizeCardsRemaining;

  const handlePlayPokemon = (benchPosition: PokemonPosition) => {
    if (!selectedCardInstance || !onAction) return;

    // Extract cardId from selectedCardInstance (format: "hand-{index}-{cardId}")
    const match = selectedCardInstance.match(/hand-\d+-(.+)/);
    if (!match || !match[1]) return;

    const cardId = match[1];
    if (!cardId) return;

    const card = playerCards?.get(cardId);

    // Only allow Pokemon cards to be played to bench
    if (!card || card.cardType !== CardType.POKEMON) {
      return;
    }

    onAction(PlayerActionType.PLAY_POKEMON, {
      cardId,
      target: benchPosition,
    });
  };

  const handleCompleteSetup = () => {
    if (onAction && canCompleteSetup) {
      onAction(PlayerActionType.COMPLETE_INITIAL_SETUP, {});
    }
  };

  // Determine available bench positions
  const getAvailableBenchPositions = (): PokemonPosition[] => {
    const positions: PokemonPosition[] = [
      PokemonPosition.BENCH_0,
      PokemonPosition.BENCH_1,
      PokemonPosition.BENCH_2,
      PokemonPosition.BENCH_3,
      PokemonPosition.BENCH_4,
    ];
    const occupiedPositions = new Set(
      matchState.playerState.bench.map((p) => p.position)
    );
    return positions.filter((pos) => !occupiedPositions.has(pos));
  };

  const availableBenchPositions = getAvailableBenchPositions();

  return (
    <div className="flex flex-col h-full">
      {/* Instructions Header */}
      <div className="bg-green-50 border-b-2 border-green-200 p-4">
        <h2 className="text-lg font-semibold text-green-800 mb-1">
          Initial Setup - Bench Pokemon
        </h2>
        <p className="text-sm text-green-700">
          Optionally play Pokemon to your bench (max {maxBench}). Prize cards: {prizeCardsRemaining}
        </p>
      </div>

      {/* Game Board */}
      <div className="flex-1 overflow-hidden">
        <GameBoard
          playerState={matchState.playerState}
          opponentState={matchState.opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          selectedCardInstance={selectedCardInstance}
          highlightableTargets={highlightableTargets}
          onCardClick={onCardClick}
          onCardDoubleClick={onCardDoubleClick}
          onTargetClick={onTargetClick}
        />
      </div>

      {/* Action Panel */}
      <div className="bg-gray-100 border-t p-4">
        <div className="max-w-2xl mx-auto space-y-3">
          {/* Play Pokemon to Bench */}
          {canPlayPokemon && availableBenchPositions.length > 0 && selectedCardInstance && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700">
                Play Pokemon to Bench:
              </p>
              <div className="grid grid-cols-5 gap-2">
                {availableBenchPositions.slice(0, 5).map((position) => (
                  <button
                    key={position}
                    onClick={() => handlePlayPokemon(position)}
                    className="px-3 py-2 bg-blue-600 text-white text-sm font-semibold rounded hover:bg-blue-700 transition-colors"
                  >
                    Bench {position.split('_')[1]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Complete Setup Button */}
          {canCompleteSetup && (
            <div className="pt-2 border-t">
              <button
                onClick={handleCompleteSetup}
                className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-md"
              >
                Complete Initial Setup
              </button>
              <p className="text-sm text-gray-600 text-center mt-2">
                {benchCount === 0
                  ? 'You can skip playing bench Pokemon and proceed to the game.'
                  : `You have ${benchCount} Pokemon on your bench. Click to proceed.`}
              </p>
            </div>
          )}

          {/* Status Messages */}
          {!canCompleteSetup && (
            <p className="text-center text-gray-600 text-sm">
              Waiting for opponent to complete their setup...
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectBenchPokemonState;

