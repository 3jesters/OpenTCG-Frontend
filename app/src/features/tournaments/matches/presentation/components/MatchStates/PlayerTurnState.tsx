/**
 * OpenTCG Frontend - Player Turn State Component
 * Full game board with mirror layout and action panel
 */

import React from 'react';
import { MatchStateResponse, PlayerState } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameBoard } from '../GameBoard';
import { ActionPanel } from '../ActionPanel';

interface PlayerTurnStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  selectedCardInstance?: string | null;
  selectedCardId?: string | null;
  highlightableTargets?: string[];
  isPlayerTurn: boolean;
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  onTargetClick?: (instanceKey: string) => void;
  onAction: (actionType: string, actionData: Record<string, unknown>) => void;
  onClearSelection?: () => void;
  isLoading?: boolean;
}

export const PlayerTurnState: React.FC<PlayerTurnStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  selectedCardInstance,
  selectedCardId,
  highlightableTargets,
  isPlayerTurn,
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
  onAction,
  onClearSelection,
  isLoading,
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Game Board */}
      <div className="flex-1 min-h-0 overflow-hidden">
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
      {isPlayerTurn && (
        <div className="flex-shrink-0 border-t-2 border-gray-300 bg-white">
          <ActionPanel
            availableActions={matchState.availableActions}
            isPlayerTurn={isPlayerTurn}
            selectedCardInstance={selectedCardInstance}
            selectedCardId={selectedCardId}
            playerState={matchState.playerState}
            onAction={onAction}
            onClearSelection={onClearSelection}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
};

export default PlayerTurnState;

