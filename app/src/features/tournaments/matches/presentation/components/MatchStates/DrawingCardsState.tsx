/**
 * OpenTCG Frontend - Drawing Cards State Component
 * Displays draw cards button and hand after drawing with battle arena
 */

import React, { useState, useEffect } from 'react';
import { MatchStateResponse, PlayerActionType } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { Hand } from '../Hand';
import { RevealedHand } from '../RevealedHand';
import { GameBoard } from '../GameBoard';

interface DrawingCardsStateProps {
  matchState: MatchStateResponse;
  playerCards?: Map<string, CardSummary>;
  opponentCards?: Map<string, CardSummary>;
  isPlayerTurn?: boolean;
  onCardDoubleClick?: (cardId: string) => void;
  onAction?: (actionType: string, actionData: Record<string, unknown>) => void;
  onCardClick?: (cardId: string, instanceKey: string) => void;
  selectedCardInstance?: string | null;
}

export const DrawingCardsState: React.FC<DrawingCardsStateProps> = ({
  matchState,
  playerCards,
  opponentCards,
  isPlayerTurn = false,
  onCardDoubleClick,
  onAction,
  onCardClick,
  selectedCardInstance,
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [animatedHand, setAnimatedHand] = useState<string[]>([]);
  const [previousHandLength, setPreviousHandLength] = useState(0);
  
  // Opponent hand animation state
  const [isOpponentDrawing, setIsOpponentDrawing] = useState(false);
  const [opponentAnimatedHand, setOpponentAnimatedHand] = useState<number[]>([]);
  const [previousOpponentHandCount, setPreviousOpponentHandCount] = useState(0);

  const hasDrawnCards = matchState.playerState.hand.length > 0;
  const drawCardsInActions = matchState.availableActions.includes(PlayerActionType.DRAW_INITIAL_CARDS);
  // Show button if: player hasn't drawn AND (action is available OR it's their turn OR both can draw simultaneously)
  const canDrawCards = !hasDrawnCards && (drawCardsInActions || isPlayerTurn || matchState.currentPlayer === null);
  const opponentHasDrawn = matchState.opponentState.handCount > 0;
  const opponentRevealedHand = matchState.opponentState.revealedHand || [];
  const opponentDeckId = matchState.opponentDeckId;
  const playerDeckId = matchState.playerDeckId;
  const isOpponentDeckVisible = opponentDeckId !== null;

  // Detect when cards are drawn and animate them
  useEffect(() => {
    const currentHandLength = matchState.playerState.hand.length;
    const currentHand = matchState.playerState.hand;
    
    // If hand length increased from 0, we just drew cards
    if (currentHandLength > previousHandLength && previousHandLength === 0 && currentHandLength > 0) {
      setIsDrawing(true);
      setAnimatedHand([]);
      
      // Animate cards appearing one by one
      currentHand.forEach((cardId, index) => {
        setTimeout(() => {
          setAnimatedHand(prev => {
            const newHand = [...prev, cardId];
            // Animation complete when all cards are added
            if (newHand.length === currentHandLength) {
              setTimeout(() => setIsDrawing(false), 500); // Wait for last animation to complete
            }
            return newHand;
          });
        }, index * 150); // 150ms delay between each card
      });
    }
    
    setPreviousHandLength(currentHandLength);
  }, [matchState.playerState.hand, previousHandLength]);

  // Reset animation state when hand is cleared (redraw)
  useEffect(() => {
    if (matchState.playerState.hand.length === 0) {
      setAnimatedHand([]);
      setIsDrawing(false);
      setPreviousHandLength(0);
    }
  }, [matchState.playerState.hand.length]);

  // Detect when opponent draws cards and animate them
  useEffect(() => {
    const currentOpponentHandCount = matchState.opponentState.handCount;
    
    // If opponent hand count increased from 0, they just drew cards
    if (currentOpponentHandCount > previousOpponentHandCount && previousOpponentHandCount === 0 && currentOpponentHandCount > 0) {
      setIsOpponentDrawing(true);
      setOpponentAnimatedHand([]);
      
      // Animate cards appearing one by one (we only know the count, not the actual cards)
      const handCount = currentOpponentHandCount;
      const cardsToShow = Math.min(handCount, 7); // Show max 7 cards
      
      for (let i = 0; i < cardsToShow; i++) {
        setTimeout(() => {
          setOpponentAnimatedHand(prev => {
            const newHand = [...prev, i + 1];
            // Animation complete when all cards are added
            if (newHand.length === cardsToShow) {
              setTimeout(() => setIsOpponentDrawing(false), 500); // Wait for last animation to complete
            }
            return newHand;
          });
        }, i * 150); // 150ms delay between each card
      }
    }
    
    setPreviousOpponentHandCount(currentOpponentHandCount);
  }, [matchState.opponentState.handCount, previousOpponentHandCount]);

  const handleDrawCards = () => {
    if (onAction && !isDrawing) {
      setIsDrawing(true);
      // Allow action even if not in availableActions - let backend validate
      // This handles cases where the button should be shown but availableActions hasn't updated yet
      onAction(PlayerActionType.DRAW_INITIAL_CARDS, {});
    }
  };

  // Use animated hand during drawing animation, otherwise use actual hand
  const displayHand = isDrawing ? animatedHand : matchState.playerState.hand;

  return (
    <div className="flex flex-col h-full relative">
      {/* Instructions Header - Overlay on top of game board */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-yellow-50 border-b-2 border-yellow-200 p-3 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-yellow-800 mb-1">
              Draw Initial Cards
            </h2>
            <p className="text-sm text-yellow-700">
              {isDrawing
                ? 'Drawing cards...'
                : hasDrawnCards
                ? 'Review your hand. If your deck is invalid, you must redraw.'
                : 'Click "Draw Cards" to draw your initial 7 cards.'}
            </p>
          </div>
          {!hasDrawnCards && canDrawCards && !isDrawing && (
            <button
              onClick={handleDrawCards}
              disabled={isDrawing}
              className="ml-4 px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Draw Cards
            </button>
          )}
          {hasDrawnCards && canDrawCards && !isDrawing && (
            <button
              onClick={handleDrawCards}
              disabled={isDrawing}
              className="ml-4 px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Redraw Cards
            </button>
          )}
        </div>
        {/* Deck Information */}
        {isOpponentDeckVisible && (
          <div className="mt-2 pt-2 border-t border-yellow-300">
            <div className="flex justify-between text-xs">
              <div>
                <span className="font-semibold text-yellow-900">Your Deck:</span>{' '}
                <span className="text-yellow-800">{playerDeckId || 'Unknown'}</span>
              </div>
              <div>
                <span className="font-semibold text-yellow-900">Opponent Deck:</span>{' '}
                <span className="text-yellow-800">{opponentDeckId}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Game Board with Battle Arena */}
      <div className="flex-1 min-h-0 overflow-hidden pt-24">
        <GameBoard
          playerState={matchState.playerState}
          opponentState={matchState.opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          selectedCardInstance={selectedCardInstance}
          onCardClick={onCardClick}
          onCardDoubleClick={onCardDoubleClick}
          animatedHand={isDrawing ? animatedHand : undefined}
          isAnimatingHand={isDrawing}
          opponentAnimatedHand={isOpponentDrawing ? opponentAnimatedHand : undefined}
          isAnimatingOpponentHand={isOpponentDrawing}
        />
      </div>

      {/* Opponent's Revealed Hand (if they need to redraw) - Overlay */}
      {opponentRevealedHand.length > 0 && (
        <div className="absolute top-24 left-0 right-0 z-10 p-4 bg-gray-50 border-b-2 border-gray-300 shadow-md">
          <RevealedHand
            opponentState={matchState.opponentState}
            matchState={matchState.state}
            cards={opponentCards}
            onCardDoubleClick={onCardDoubleClick}
          />
        </div>
      )}

      {/* Status Footer - Overlay at bottom */}
      <div className="absolute bottom-0 left-0 right-0 z-10 bg-gray-100 border-t-2 border-gray-300 p-3 text-center text-sm text-gray-600 shadow-md">
        {isDrawing && (
          <p className="text-blue-600 font-semibold animate-pulse">
            Drawing cards... ({animatedHand.length}/{matchState.playerState.hand.length || 7})
          </p>
        )}
        {!isDrawing && opponentHasDrawn && !hasDrawnCards && (
          <p>Opponent has drawn their cards. Waiting for you...</p>
        )}
        {!isDrawing && hasDrawnCards && !opponentHasDrawn && (
          <p>You have drawn your cards. Waiting for opponent...</p>
        )}
        {!isDrawing && hasDrawnCards && opponentHasDrawn && !canDrawCards && (
          <p className="text-green-600 font-semibold">
            Both players have valid decks. Proceeding to next phase...
          </p>
        )}
      </div>
    </div>
  );
};

export default DrawingCardsState;

