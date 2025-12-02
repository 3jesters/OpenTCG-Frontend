/**
 * OpenTCG Frontend - Select Active Pokemon State Component
 * Displays hand and allows selecting active Pokemon
 */

import React from 'react';
import { MatchStateResponse, PlayerActionType, PokemonPosition } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { CardType } from '../../../../../../types/enums';
import { GameBoard } from '../GameBoard';
import { ActionData } from '../../../../../../shared/types/common.types';

interface SelectActivePokemonStateProps {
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

export const SelectActivePokemonState: React.FC<SelectActivePokemonStateProps> = ({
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
  const hasSelectedActive = matchState.playerState.activePokemon !== null;
  const opponentHasSelected = matchState.opponentState.activePokemon !== null;
  const canSetActive = matchState.availableActions.includes(PlayerActionType.SET_ACTIVE_POKEMON);

  const handleSetActivePokemon = () => {
    if (!selectedCardInstance || !onAction) return;

    // Extract cardId from selectedCardInstance (format: "hand-{index}-{cardId}")
    const match = selectedCardInstance.match(/hand-\d+-(.+)/);
    if (!match || !match[1]) return;

    const cardId = match[1];
    if (!cardId) return;

    const card = playerCards?.get(cardId);

    // Only allow Pokemon cards to be set as active
    if (!card || card.cardType !== CardType.POKEMON) {
      return;
    }

    onAction(PlayerActionType.SET_ACTIVE_POKEMON, {
      cardId,
      target: PokemonPosition.ACTIVE,
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Instructions Header */}
      <div className="bg-blue-50 border-b-2 border-blue-200 p-4">
        <h2 className="text-lg font-semibold text-blue-800 mb-1">
          Select Active Pokemon
        </h2>
        <p className="text-sm text-blue-700">
          {hasSelectedActive
            ? opponentHasSelected
              ? 'Both players have selected their active Pokemon.'
              : 'You have selected your active Pokemon. Waiting for opponent...'
            : 'Select a Pokemon from your hand to be your active Pokemon.'}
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
      {!hasSelectedActive && canSetActive && (
        <div className="bg-gray-100 border-t p-4">
          <div className="max-w-2xl mx-auto">
            {selectedCardInstance ? (
              <div className="space-y-2">
                <button
                  onClick={handleSetActivePokemon}
                  className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                >
                  Set as Active Pokemon
                </button>
                <p className="text-sm text-gray-600 text-center">
                  Click the button above to set the selected Pokemon as your active Pokemon
                </p>
              </div>
            ) : (
              <p className="text-center text-gray-600">
                Select a Pokemon from your hand to set as active
              </p>
            )}
          </div>
        </div>
      )}

      {/* Status Footer */}
      {hasSelectedActive && (
        <div className="bg-gray-100 border-t p-3 text-center text-sm">
          {opponentHasSelected ? (
            <p className="text-green-600 font-semibold">
              Both players ready. Proceeding to next phase...
            </p>
          ) : (
            <p className="text-gray-600">
              Waiting for opponent to select their active Pokemon...
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default SelectActivePokemonState;

