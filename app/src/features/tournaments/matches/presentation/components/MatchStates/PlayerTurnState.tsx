/**
 * OpenTCG Frontend - Player Turn State Component
 * Full game board with mirror layout and action panel
 */

import React from 'react';
import { MatchStateResponse, PlayerIdentifier } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameBoard } from '../GameBoard';
import { ActionPanel } from '../ActionPanel';
import { ActionData } from '../../../../../../shared/types/common.types';

interface PlayerTurnStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  selectedCardInstance?: string | null;
  selectedCardId?: string | null;
  highlightableTargets?: string[];
  isPlayerTurn: boolean;
  currentPlayerIdentifier?: PlayerIdentifier | null;
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  onTargetClick?: (instanceKey: string) => void;
  onAction: (actionType: string, actionData: ActionData) => void;
  onClearSelection?: () => void;
  isLoading?: boolean;
  onShowPrizeSelection?: () => void;
  onDiscardPileClick?: () => void;
  onDiscardPileDoubleClick?: () => void;
  onOpponentDiscardPileClick?: () => void;
  onOpponentDiscardPileDoubleClick?: () => void;
}

export const PlayerTurnState: React.FC<PlayerTurnStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  selectedCardInstance,
  selectedCardId,
  highlightableTargets,
  isPlayerTurn,
  currentPlayerIdentifier,
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
  onAction,
  onClearSelection,
  isLoading,
  onShowPrizeSelection,
  onDiscardPileClick,
  onDiscardPileDoubleClick,
  onOpponentDiscardPileClick,
  onOpponentDiscardPileDoubleClick,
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
          availableActions={matchState.availableActions}
          onCardClick={onCardClick}
          onCardDoubleClick={onCardDoubleClick}
          onTargetClick={onTargetClick}
          onAction={onAction}
          onDiscardPileClick={onDiscardPileClick}
          onDiscardPileDoubleClick={onDiscardPileDoubleClick}
          onOpponentDiscardPileClick={onOpponentDiscardPileClick}
          onOpponentDiscardPileDoubleClick={onOpponentDiscardPileDoubleClick}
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
            opponentState={matchState.opponentState}
            playerCards={playerCards}
            opponentCards={opponentCards}
            currentPlayerIdentifier={currentPlayerIdentifier}
            onAction={onAction}
            onClearSelection={onClearSelection}
            isLoading={isLoading}
            onShowPrizeSelection={onShowPrizeSelection}
            coinFlipState={matchState.coinFlipState}
            onCardDoubleClick={onCardDoubleClick}
          />
        </div>
      )}
    </div>
  );
};

export default PlayerTurnState;

