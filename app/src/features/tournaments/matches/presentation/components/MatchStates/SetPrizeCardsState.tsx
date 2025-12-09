/**
 * OpenTCG Frontend - Set Prize Cards State Component
 * Displays set prize cards button and game board during SET_PRIZE_CARDS phase
 */

import React, { useState, useEffect } from 'react';
import { MatchStateResponse, PlayerActionType } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { GameBoard } from '../GameBoard';
import { ActionData } from '../../../../../../shared/types/common.types';

interface SetPrizeCardsStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  isPlayerTurn?: boolean;
  onCardDoubleClick?: (cardId: string) => void;
  onAction?: (actionType: string, actionData: ActionData) => void;
  onCardClick?: (cardId: string, instanceKey: string) => void;
  selectedCardInstance?: string | null;
}

export const SetPrizeCardsState: React.FC<SetPrizeCardsStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  isPlayerTurn = false,
  onCardDoubleClick,
  onAction,
  onCardClick,
  selectedCardInstance,
}) => {
  const [isSetting, setIsSetting] = useState(false);
  const [previousDeckCount, setPreviousDeckCount] = useState<number | null>(null);
  const [previousPrizeCount, setPreviousPrizeCount] = useState<number | null>(null);

  // Check if player has set prize cards
  const hasSetPrizeCards = !matchState.availableActions.includes(PlayerActionType.SET_PRIZE_CARDS);
  
  // Calculate prize card count from deck reduction
  // Before setting: deckCount = 53, prizeCardsRemaining = 0
  // After setting: deckCount = 47, prizeCardsRemaining = 6
  // So prize count = previousDeckCount - currentDeckCount OR prizeCardsRemaining
  const prizeCardCount = matchState.playerState.prizeCardsRemaining > 0
    ? matchState.playerState.prizeCardsRemaining
    : previousDeckCount && previousDeckCount > matchState.playerState.deckCount
    ? previousDeckCount - matchState.playerState.deckCount
    : 6; // Default to 6 if we can't calculate

  // Check opponent status
  const opponentHasSetPrizeCards = matchState.opponentState.prizeCardsRemaining > 0;
  const opponentDeckId = matchState.opponentDeckId;
  const playerDeckId = matchState.playerDeckId;
  const isOpponentDeckVisible = opponentDeckId !== null;

  // Track deck count changes to detect when prize cards are set
  useEffect(() => {
    const currentDeckCount = matchState.playerState.deckCount;
    const currentPrizeCount = matchState.playerState.prizeCardsRemaining;

    // If deck count decreased and prize count increased, prize cards were just set
    if (
      previousDeckCount !== null &&
      currentDeckCount < previousDeckCount &&
      currentPrizeCount > (previousPrizeCount || 0)
    ) {
      setIsSetting(false);
    }

    setPreviousDeckCount(currentDeckCount);
    setPreviousPrizeCount(currentPrizeCount);
  }, [matchState.playerState.deckCount, matchState.playerState.prizeCardsRemaining, previousDeckCount, previousPrizeCount]);

  // Initialize previous deck count on mount
  useEffect(() => {
    if (previousDeckCount === null) {
      setPreviousDeckCount(matchState.playerState.deckCount);
      setPreviousPrizeCount(matchState.playerState.prizeCardsRemaining);
    }
  }, [matchState.playerState.deckCount, matchState.playerState.prizeCardsRemaining, previousDeckCount]);

  const handleSetPrizeCards = () => {
    if (onAction && !isSetting && !hasSetPrizeCards) {
      setIsSetting(true);
      // SET_PRIZE_CARDS action requires no actionData
      onAction(PlayerActionType.SET_PRIZE_CARDS, {});
    }
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Instructions Header - Overlay on top of game board */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-purple-50 border-b-2 border-purple-200 p-3 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-purple-800 mb-1">
              Set Prize Cards
            </h2>
            <p className="text-sm text-purple-700">
              {isSetting
                ? 'Setting prize cards...'
                : hasSetPrizeCards
                ? `You have set your ${prizeCardCount} prize cards. Waiting for opponent...`
                : `Take the top ${prizeCardCount} cards from your deck and set them as prize cards.`}
            </p>
          </div>
          {!hasSetPrizeCards && !isSetting && (
            <button
              onClick={handleSetPrizeCards}
              disabled={isSetting}
              className="ml-4 px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Set Prize Cards
            </button>
          )}
        </div>
        {/* Deck Information */}
        <div className="mt-2 pt-2 border-t border-purple-300">
          <div className="flex justify-between text-xs">
            <div>
              <span className="font-semibold text-purple-900">Your Deck:</span>{' '}
              <span className="text-purple-800">
                {matchState.playerState.deckCount} cards remaining
              </span>
              {hasSetPrizeCards && (
                <span className="text-purple-700 ml-2">
                  ({prizeCardCount} prize cards set)
                </span>
              )}
            </div>
            {isOpponentDeckVisible && (
              <div>
                <span className="font-semibold text-purple-900">Opponent Deck:</span>{' '}
                <span className="text-purple-800">
                  {matchState.opponentState.deckCount} cards remaining
                </span>
                {opponentHasSetPrizeCards && (
                  <span className="text-purple-700 ml-2">
                    ({matchState.opponentState.prizeCardsRemaining} prize cards set)
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex-1 min-h-0 overflow-hidden pt-24">
        <GameBoard
          playerState={matchState.playerState}
          opponentState={matchState.opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          selectedCardInstance={selectedCardInstance}
          onCardClick={onCardClick}
          onCardDoubleClick={onCardDoubleClick}
          matchState={matchState.state}
        />
      </div>

      {/* Status Footer - Overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gray-100 border-t-2 border-gray-300 p-3 text-center text-sm text-gray-600 shadow-md">
        {isSetting && (
          <p className="text-purple-600 font-semibold animate-pulse">
            Setting prize cards...
          </p>
        )}
        {!isSetting && hasSetPrizeCards && !opponentHasSetPrizeCards && (
          <p>You have set your prize cards. Waiting for opponent to set their prize cards...</p>
        )}
        {!isSetting && !hasSetPrizeCards && opponentHasSetPrizeCards && (
          <p>Opponent has set their prize cards. Waiting for you...</p>
        )}
        {!isSetting && hasSetPrizeCards && opponentHasSetPrizeCards && (
          <p className="text-green-600 font-semibold">
            Both players have set their prize cards. Proceeding to next phase...
          </p>
        )}
      </div>
    </div>
  );
};

export default SetPrizeCardsState;

