/**
 * OpenTCG Frontend - Initial Setup State Component
 * Displays setup progress and active Pokemon selection
 */

import React from 'react';
import { MatchStateResponse } from '../../../domain/types/match.types';
import { GameBoard } from '../GameBoard';
import { CardSummary } from '../../../../../../types';

interface InitialSetupStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  selectedCardInstance?: string | null;
  highlightableTargets?: string[];
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  onTargetClick?: (instanceKey: string) => void;
}

export const InitialSetupState: React.FC<InitialSetupStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  selectedCardInstance,
  highlightableTargets,
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Setup Instructions */}
      <div className="bg-yellow-50 border-b-2 border-yellow-200 p-4 text-center">
        <h2 className="text-lg font-semibold text-yellow-800 mb-1">
          Initial Setup Phase
        </h2>
        <p className="text-sm text-yellow-700">
          Select your active Pokemon from your hand
        </p>
      </div>

      {/* Game Board Preview */}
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
    </div>
  );
};

export default InitialSetupState;

