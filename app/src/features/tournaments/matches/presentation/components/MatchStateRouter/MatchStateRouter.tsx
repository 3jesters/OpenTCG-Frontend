/**
 * OpenTCG Frontend - Match State Router Component
 * Routes to appropriate state component based on match state
 */

import React from 'react';
import { MatchState, MatchStateResponse, PlayerIdentifier } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { ActionData } from '../../../../../../shared/types/common.types';
import { WaitingForPlayersState } from '../MatchStates/WaitingForPlayersState';
import { DeckValidationState } from '../MatchStates/DeckValidationState';
import { MatchApprovalState } from '../MatchStates/MatchApprovalState';
import { PreGameSetupState } from '../MatchStates/PreGameSetupState';
import { DrawingCardsState } from '../MatchStates/DrawingCardsState';
import { SetPrizeCardsState } from '../MatchStates/SetPrizeCardsState';
import { SelectActivePokemonState } from '../MatchStates/SelectActivePokemonState';
import { SelectBenchPokemonState } from '../MatchStates/SelectBenchPokemonState';
import { FirstPlayerSelectionState } from '../MatchStates/FirstPlayerSelectionState';
import { InitialSetupState } from '../MatchStates/InitialSetupState';
import { PlayerTurnState } from '../MatchStates/PlayerTurnState';
import { BetweenTurnsState } from '../MatchStates/BetweenTurnsState';
import { MatchEndedState } from '../MatchStates/MatchEndedState';
import { CancelledState } from '../MatchStates/CancelledState';

interface MatchStateRouterProps {
  matchState: MatchStateResponse;
  playerId: string | null | undefined;
  tournamentId?: string | null;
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

export const MatchStateRouter: React.FC<MatchStateRouterProps> = ({
  matchState,
  playerId,
  tournamentId,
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
  const commonProps = {
    matchState,
    playerCards,
    opponentCards,
    selectedCardInstance,
    highlightableTargets,
    onCardClick,
    onCardDoubleClick,
    onTargetClick,
  };

  switch (matchState.state) {
    case MatchState.WAITING_FOR_PLAYERS:
      return <WaitingForPlayersState matchState={matchState} tournamentId={tournamentId} />;

    case MatchState.DECK_VALIDATION:
      return <DeckValidationState matchState={matchState} />;

    case MatchState.MATCH_APPROVAL:
      return (
        <MatchApprovalState
          matchState={matchState}
          onAction={onAction}
        />
      );

    case MatchState.PRE_GAME_SETUP:
      return <PreGameSetupState matchState={matchState} />;

    case MatchState.DRAWING_CARDS:
      return (
        <DrawingCardsState
          matchState={matchState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          isPlayerTurn={isPlayerTurn}
          onCardDoubleClick={onCardDoubleClick}
          onAction={onAction}
          onCardClick={onCardClick}
          selectedCardInstance={selectedCardInstance}
        />
      );

    case MatchState.SET_PRIZE_CARDS:
      return (
        <SetPrizeCardsState
          matchState={matchState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          isPlayerTurn={isPlayerTurn}
          onCardDoubleClick={onCardDoubleClick}
          onAction={onAction}
          onCardClick={onCardClick}
          selectedCardInstance={selectedCardInstance}
        />
      );

    case MatchState.SELECT_ACTIVE_POKEMON:
      return (
        <SelectActivePokemonState
          {...commonProps}
          selectedCardInstance={selectedCardInstance}
          highlightableTargets={highlightableTargets}
          onAction={onAction}
        />
      );

    case MatchState.SELECT_BENCH_POKEMON:
      return (
        <SelectBenchPokemonState
          {...commonProps}
          selectedCardInstance={selectedCardInstance}
          highlightableTargets={highlightableTargets}
          onAction={onAction}
        />
      );

    case MatchState.FIRST_PLAYER_SELECTION:
      return (
        <FirstPlayerSelectionState
          matchState={matchState}
          playerId={playerId}
          onAction={onAction}
        />
      );

    case MatchState.INITIAL_SETUP:
      return (
        <InitialSetupState
          {...commonProps}
          selectedCardInstance={selectedCardInstance}
          highlightableTargets={highlightableTargets}
        />
      );

    case MatchState.PLAYER_TURN:
    case MatchState.BETWEEN_TURNS:
      if (matchState.state === MatchState.BETWEEN_TURNS) {
        return (
          <BetweenTurnsState
            matchState={matchState}
            playerCards={playerCards}
            opponentCards={opponentCards}
            onCardDoubleClick={onCardDoubleClick}
          />
        );
      }
      return (
        <PlayerTurnState
          {...commonProps}
          selectedCardId={selectedCardId}
          isPlayerTurn={isPlayerTurn}
          currentPlayerIdentifier={currentPlayerIdentifier}
          onAction={onAction}
          onClearSelection={onClearSelection}
          isLoading={isLoading}
          onShowPrizeSelection={onShowPrizeSelection}
          onDiscardPileClick={onDiscardPileClick}
          onDiscardPileDoubleClick={onDiscardPileDoubleClick}
          onOpponentDiscardPileClick={onOpponentDiscardPileClick}
          onOpponentDiscardPileDoubleClick={onOpponentDiscardPileDoubleClick}
        />
      );

    case MatchState.MATCH_ENDED:
      return (
        <MatchEndedState
          matchState={matchState}
          playerId={playerId}
          playerCards={playerCards}
          opponentCards={opponentCards}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    case MatchState.CANCELLED:
      return <CancelledState matchState={matchState} />;

    default:
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Unknown State
            </h2>
            <p className="text-gray-600">
              Match state: {matchState.state}
            </p>
          </div>
        </div>
      );
  }
};

export default MatchStateRouter;

