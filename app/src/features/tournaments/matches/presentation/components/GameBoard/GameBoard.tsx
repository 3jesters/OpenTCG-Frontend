/**
 * OpenTCG Frontend - Game Board Component
 * Mirror layout: opponent (top), battle arena (center), player (bottom)
 */

import React from 'react';
import { PlayerState, OpponentState, MatchState } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { OpponentSide } from '../OpponentSide';
import { PlayerSide } from '../PlayerSide';
import { BattleArena } from '../BattleArena';
import { ActionData } from '../../../../../../shared/types/common.types';

interface GameBoardProps {
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardSummary>; // Player's cards map
  opponentCards?: Map<string, CardSummary>; // Opponent's cards map
  selectedCardInstance?: string | null; // Unique identifier for selected card instance
  highlightableTargets?: string[]; // Instance keys of highlightable targets
  availableActions?: string[]; // Available actions for the current turn
  onCardClick?: (cardId: string, instanceKey: string) => void; // instanceKey is unique identifier for this card instance
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-click to show card details
  onTargetClick?: (instanceKey: string) => void; // Handler for clicking a highlighted target
  onAction?: (actionType: string, actionData: ActionData) => void; // Handler for direct actions like ATTACK
  animatedHand?: string[]; // Optional animated hand for drawing animation (player)
  isAnimatingHand?: boolean; // Whether player hand is currently animating
  opponentAnimatedHand?: number[]; // Optional animated hand count for opponent (array of counts to animate)
  isAnimatingOpponentHand?: boolean; // Whether opponent hand is currently animating
  onDiscardPileClick?: () => void; // Handler for clicking discard pile
  onDiscardPileDoubleClick?: () => void; // Handler for double clicking discard pile
  onOpponentDiscardPileClick?: () => void; // Handler for clicking opponent discard pile
  onOpponentDiscardPileDoubleClick?: () => void; // Handler for double clicking opponent discard pile
  matchState?: MatchState; // Current match state to determine if prizes are initialized
}

/**
 * Component to display game board with mirror layout
 * Top half: Opponent side
 * Center: Battle arena divider
 * Bottom half: Player side
 */
export const GameBoard: React.FC<GameBoardProps> = ({
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  selectedCardInstance,
  highlightableTargets = [],
  availableActions = [],
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
  onAction,
  animatedHand,
  isAnimatingHand = false,
  opponentAnimatedHand,
  isAnimatingOpponentHand = false,
  onDiscardPileClick,
  onDiscardPileDoubleClick,
  onOpponentDiscardPileClick,
  onOpponentDiscardPileDoubleClick,
  matchState,
}) => {
  // Prizes are not initialized during DRAWING_CARDS state
  const arePrizesInitialized = matchState !== MatchState.DRAWING_CARDS;

  return (
    <div className="flex flex-col h-full min-h-screen bg-gradient-to-b from-gray-50 via-gray-100 to-blue-50">
      {/* Opponent Side (Top Half) */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {opponentState && (
          <OpponentSide
            onDiscardPileClick={onOpponentDiscardPileClick}
            onDiscardPileDoubleClick={onOpponentDiscardPileDoubleClick}
            opponentState={opponentState}
            cards={opponentCards}
            onCardDoubleClick={onCardDoubleClick}
            animatedHand={opponentAnimatedHand}
            isAnimatingHand={isAnimatingOpponentHand}
            arePrizesInitialized={arePrizesInitialized}
          />
        )}
      </div>

      {/* Battle Arena Divider (Center) */}
      <BattleArena />

      {/* Player Side (Bottom Half) */}
      <div className="flex-1 min-h-0 overflow-x-hidden overflow-y-visible">
        {playerState && (
          <PlayerSide
            playerState={playerState}
            cards={playerCards}
            selectedCardInstance={selectedCardInstance}
            highlightableTargets={highlightableTargets}
            availableActions={availableActions}
            onCardClick={onCardClick}
            onCardDoubleClick={onCardDoubleClick}
            onTargetClick={onTargetClick}
            onAction={onAction}
            animatedHand={animatedHand}
            isAnimatingHand={isAnimatingHand}
            onDiscardPileClick={onDiscardPileClick}
          onDiscardPileDoubleClick={onDiscardPileDoubleClick}
            arePrizesInitialized={arePrizesInitialized}
          />
        )}
      </div>
    </div>
  );
};

export default GameBoard;

