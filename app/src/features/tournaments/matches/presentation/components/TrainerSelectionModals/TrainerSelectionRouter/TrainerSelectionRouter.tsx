/**
 * OpenTCG Frontend - Trainer Selection Router
 * Central component that orchestrates selection modals for trainer cards
 */

import React, { useState, useEffect } from 'react';
import {
  PlayerState,
  OpponentState,
  PlayerIdentifier,
  PokemonPosition,
  CoinFlipState,
} from '../../../../domain/types/match.types';
import { CardDetail } from '../../../../../../../types';
import { ActionData } from '../../../../../../../shared/types/common.types';
import {
  getTrainerSelectionRequirements,
  TrainerSelectionType,
  RequiredSelection,
} from '../../../../application/utils/trainerCardUtils';
import { TrainerEffectType } from '../../../../../../../types/card.types';
import { TrainerSource } from '../../../../../../../types/enums';
import { BenchPokemonSelectionModal } from '../BenchPokemonSelectionModal';
import { AttachedEnergiesSelectionModal } from '../AttachedEnergiesSelectionModal';
import { DiscardPileSelectionModal } from '../DiscardPileSelectionModal';
import { DeckCardsSelectionModal } from '../DeckCardsSelectionModal';
import { HandCardsSelectionModal } from '../HandCardsSelectionModal';
import { PrizeCardsSelectionModal } from '../PrizeCardsSelectionModal';
import { CoinFlipModal } from '../../CoinFlipModal';
import { useMatchContext } from '../../../../application/state/MatchContext';
import { normalizeActionDataCardIds, normalizeCardId, normalizeCardIds } from '../../../../application/utils/cardIdUtils';

interface TrainerSelectionRouterProps {
  isOpen: boolean;
  trainerCard: CardDetail;
  actualCardId?: string; // Actual cardId from hand/match state (may differ from trainerCard.cardId)
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardDetail>;
  opponentCards?: Map<string, CardDetail>;
  coinFlipState?: CoinFlipState | null;
  onComplete: (actionData: ActionData) => void;
  onClose: () => void;
  onCoinFlip?: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
}

export const TrainerSelectionRouter: React.FC<TrainerSelectionRouterProps> = ({
  isOpen,
  trainerCard,
  actualCardId,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  coinFlipState,
  onComplete,
  onClose,
  onCoinFlip,
  onCardDoubleClick,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  // Use actualCardId from hand/match state if provided, otherwise fallback to trainerCard.cardId
  const cardIdToUse = actualCardId || trainerCard.cardId;
  const [currentStep, setCurrentStep] = useState<'coinFlip' | 'playerSelection' | 'cardSelection' | 'complete'>('cardSelection');
  const [selectedTargetPlayer, setSelectedTargetPlayer] = useState<PlayerIdentifier | null>(null);
  const [currentSelectionIndex, setCurrentSelectionIndex] = useState(0);
  const [selectedPokemonPosition, setSelectedPokemonPosition] = useState<PokemonPosition | null>(null);
  const [isCompleting, setIsCompleting] = useState(false); // Guard to prevent double completion
  const [collectedData, setCollectedData] = useState<ActionData>({
    cardId: normalizeCardId(cardIdToUse),
  });

  // Get selection requirements
  const requirements = trainerCard.trainerEffects && 
    Array.isArray(trainerCard.trainerEffects) && 
    trainerCard.trainerEffects.length > 0 &&
    currentPlayerIdentifier
    ? getTrainerSelectionRequirements(
        trainerCard.trainerEffects,
        currentPlayerIdentifier
      )
    : null;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentStep('cardSelection');
      setSelectedTargetPlayer(null);
      setCurrentSelectionIndex(0);
      setSelectedPokemonPosition(null);
      setIsCompleting(false); // Reset completion guard
      setCollectedData({ cardId: normalizeCardId(cardIdToUse) });
    }
  }, [isOpen, cardIdToUse]);

  // If no requirements (no effects or empty array) OR no selections needed, submit immediately
  useEffect(() => {
    const shouldAutoSubmit = isOpen && currentPlayerIdentifier && (
      !requirements || 
      (requirements && requirements.selections.length === 0)
    );
    if (shouldAutoSubmit) {
      // No selections needed - submit immediately
      const actionData: ActionData = {
        cardId: normalizeCardId(cardIdToUse),
      };
      // Add instanceId to ensure only one instance is played
      if (trainerCard.instanceId) {
        actionData.instanceId = trainerCard.instanceId;
      }
      // Normalize all cardIds in actionData before submitting
      const normalizedActionData = normalizeActionDataCardIds(actionData);
      onComplete(normalizedActionData);
      onClose();
    }
  }, [isOpen, requirements, currentPlayerIdentifier, cardIdToUse, trainerCard.instanceId, onComplete, onClose]);

  // Check if coin flip is needed
  useEffect(() => {
    if (
      isOpen &&
      requirements?.needsCoinFlip &&
      coinFlipState?.context === 'TRAINER' &&
      coinFlipState.status !== 'COMPLETED'
    ) {
      setCurrentStep('coinFlip');
    }
  }, [isOpen, requirements?.needsCoinFlip, coinFlipState]);

  // Auto-advance after coin flip completes
  useEffect(() => {
    if (
      currentStep === 'coinFlip' &&
      coinFlipState?.status === 'COMPLETED'
    ) {
      setCurrentStep('cardSelection');
    }
  }, [currentStep, coinFlipState?.status]);

  // Determine target player
  useEffect(() => {
    if (
      isOpen &&
      requirements &&
      currentStep === 'cardSelection' &&
      !selectedTargetPlayer
    ) {
      if (requirements.needsPlayerSelection) {
        setCurrentStep('playerSelection');
      } else {
        // Auto-select target player if only one option
        const allowedPlayers = requirements.allowedTargetPlayers;
        if (allowedPlayers.length === 1) {
          const targetPlayer =
            allowedPlayers[0] === 'PLAYER'
              ? currentPlayerIdentifier
              : currentPlayerIdentifier === PlayerIdentifier.PLAYER1
              ? PlayerIdentifier.PLAYER2
              : PlayerIdentifier.PLAYER1;
          setSelectedTargetPlayer(targetPlayer);
        } else {
          // Default to current player if unclear
          setSelectedTargetPlayer(currentPlayerIdentifier);
        }
      }
    }
  }, [
    isOpen,
    requirements,
    currentStep,
    selectedTargetPlayer,
    currentPlayerIdentifier,
  ]);

  if (!isOpen || !requirements || !currentPlayerIdentifier) {
    return null;
  }

  const handlePlayerSelection = (player: PlayerIdentifier) => {
    setSelectedTargetPlayer(player);
    setCurrentStep('cardSelection');
  };

  const handleSelectionComplete = (
    selection: RequiredSelection,
    value:
      | string
      | string[]
      | number
      | { instanceId: string; position: PokemonPosition }
      | Array<{ instanceId: string; position: PokemonPosition }>
  ) => {
    const newData = { ...collectedData };

    // Add targetPlayer if not already set
    if (!newData.targetPlayer && selection.targetPlayer) {
      newData.targetPlayer = selection.targetPlayer;
    }

    // Store selection based on type
    // For multiple selections of the same type, we need to accumulate them
    switch (selection.type) {
      case TrainerSelectionType.BENCH_POKEMON:
        // value should be { instanceId, position } or array of such objects
        // Modals handle multiple selections internally and return array when done
        if (typeof value === 'object' && !Array.isArray(value) && 'instanceId' in value) {
          const pokemonData = value as { instanceId: string; position: PokemonPosition };
          // For PUT_INTO_PLAY, second selection is bench position
          if (selection.effectType === TrainerEffectType.PUT_INTO_PLAY) {
            newData.target = pokemonData.position;
          } 
          // For FORCE_SWITCH and SWITCH_ACTIVE, server expects benchPosition
          else if (
            selection.effectType === TrainerEffectType.FORCE_SWITCH ||
            selection.effectType === TrainerEffectType.SWITCH_ACTIVE
          ) {
            newData.benchPosition = pokemonData.position;
          }
          // For EVOLVE_POKEMON, only target is needed (not pokemonInstanceId)
          else if (selection.effectType === TrainerEffectType.EVOLVE_POKEMON) {
            newData.target = pokemonData.position;
          }
          else {
          newData.pokemonInstanceId = pokemonData.instanceId;
          newData.target = pokemonData.position;
          // Store position for next selection (e.g., energy selection)
          setSelectedPokemonPosition(pokemonData.position);
          }
        } else if (
          Array.isArray(value) &&
          value.length > 0 &&
          typeof value[0] === 'object' &&
          'instanceId' in value[0]
        ) {
          // For multiple Pokemon, store first one in standard fields, rest in array
          const pokemonArray = value as Array<{
            instanceId: string;
            position: PokemonPosition;
          }>;
          if (pokemonArray[0]) {
            // For PUT_INTO_PLAY, second selection is bench position
            if (selection.effectType === TrainerEffectType.PUT_INTO_PLAY) {
              newData.target = pokemonArray[0].position;
            } 
            // For FORCE_SWITCH and SWITCH_ACTIVE, server expects benchPosition
            else if (
              selection.effectType === TrainerEffectType.FORCE_SWITCH ||
              selection.effectType === TrainerEffectType.SWITCH_ACTIVE
            ) {
              newData.benchPosition = pokemonArray[0].position;
            }
            // For EVOLVE_POKEMON, only target is needed (not pokemonInstanceId)
            else if (selection.effectType === TrainerEffectType.EVOLVE_POKEMON) {
              newData.target = pokemonArray[0].position;
            }
            else {
            newData.pokemonInstanceId = pokemonArray[0].instanceId;
            newData.target = pokemonArray[0].position;
            // Store position for next selection (e.g., energy selection)
            setSelectedPokemonPosition(pokemonArray[0].position);
            }
          }
          if (pokemonArray.length > 1) {
            newData.selectedPokemon = pokemonArray;
          }
        }
        break;

      case TrainerSelectionType.ACTIVE_POKEMON_ENERGIES:
        // value should be energyCardId or array of energyCardIds
        // Modals handle multiple selections internally and return array when done
        if (typeof value === 'string') {
          newData.energyCardId = normalizeCardId(value);
        } else if (Array.isArray(value) && value.length > 0) {
          // Filter to only strings (not objects)
          const stringValues = value.filter((v): v is string => typeof v === 'string');
          if (stringValues.length > 0) {
            // Store as array for multiple, or single value for one
            const firstValue = stringValues[0]!;
            if (stringValues.length === 1 && firstValue) {
              newData.energyCardId = normalizeCardId(firstValue);
            } else {
              newData.selectedEnergyCardIds = normalizeCardIds(stringValues);
            }
          }
        }
        break;

      case TrainerSelectionType.DISCARD_PILE:
        // For PUT_INTO_PLAY, first selection is discard pile (Pokémon card)
        if (selection.effectType === TrainerEffectType.PUT_INTO_PLAY) {
          if (typeof value === 'string') {
            newData.pokemonCardId = normalizeCardId(value);
          } else if (Array.isArray(value) && value.length > 0) {
            // Filter to only strings (not objects)
            const stringValues = value.filter((v): v is string => typeof v === 'string');
            if (stringValues.length > 0) {
              const firstValue = stringValues[0]!;
              if (firstValue) {
                newData.pokemonCardId = normalizeCardId(firstValue);
              }
            }
          }
        } else {
          // For other discard pile selections, use selectedCardIds
          if (typeof value === 'string') {
            newData.selectedCardIds = [normalizeCardId(value)];
          } else if (Array.isArray(value)) {
            // Filter to only strings (not objects)
            const stringValues = value.filter((v): v is string => typeof v === 'string');
            if (stringValues.length > 0) {
              newData.selectedCardIds = normalizeCardIds(stringValues);
            }
          }
        }
        break;

      case TrainerSelectionType.DECK_CARDS:
        // value should be cardId or array of cardIds
        // Modals handle multiple selections internally and return array when done
        if (typeof value === 'string') {
          newData.selectedCardIds = [normalizeCardId(value)];
        } else if (Array.isArray(value)) {
          // Filter to only strings (not objects)
          const stringValues = value.filter((v): v is string => typeof v === 'string');
          if (stringValues.length > 0) {
            // Ensure we preserve all selected cards, even if they have the same cardId
            newData.selectedCardIds = normalizeCardIds(stringValues);
          }
        }
        break;

      case TrainerSelectionType.PLAYER_HAND:
      case TrainerSelectionType.OPPONENT_HAND:
        // For DISCARD_HAND effect, use handCardId instead of selectedCardIds
        if (selection.effectType === TrainerEffectType.DISCARD_HAND) {
          if (typeof value === 'string') {
            newData.handCardId = normalizeCardId(value);
          } else if (Array.isArray(value) && value.length > 0) {
            // Filter to only strings (not objects)
            const stringValues = value.filter((v): v is string => typeof v === 'string');
            if (stringValues.length > 0) {
              const firstValue = stringValues[0]!;
              if (firstValue) {
                // For single discard, use first card
                newData.handCardId = normalizeCardId(firstValue);
                // If multiple cards need to be discarded, store rest in array
                if (stringValues.length > 1) {
                  newData.selectedCardIds = normalizeCardIds(stringValues.slice(1));
                }
              }
            }
          }
        } else if (selection.effectType === TrainerEffectType.EVOLVE_POKEMON) {
          // For EVOLVE_POKEMON, use evolutionCardId (singular string) instead of selectedCardIds
          // This is the first selection: evolution card from hand
          if (typeof value === 'string') {
            newData.evolutionCardId = normalizeCardId(value);
          } else if (Array.isArray(value) && value.length > 0) {
            // Filter to only strings (not objects)
            const stringValues = value.filter((v): v is string => typeof v === 'string');
            if (stringValues.length > 0) {
              const firstValue = stringValues[0]!;
              if (firstValue) {
                // Should only select one evolution card
                newData.evolutionCardId = normalizeCardId(firstValue);
              }
            }
          }
        } else {
          // For other hand selections (e.g., TRADE_CARDS), use selectedCardIds
          if (typeof value === 'string') {
            newData.selectedCardIds = [normalizeCardId(value)];
          } else if (Array.isArray(value)) {
            // Filter to only strings (not objects)
            const stringValues = value.filter((v): v is string => typeof v === 'string');
            if (stringValues.length > 0) {
              newData.selectedCardIds = normalizeCardIds(stringValues);
            }
          }
        }
        break;

      case TrainerSelectionType.PRIZES:
        // value should be prizeIndex or array of prizeIndices
        // Modals handle multiple selections internally and return array when done
        if (typeof value === 'number') {
          newData.prizeIndex = value;
        } else if (Array.isArray(value) && value.length > 0) {
          newData.prizeIndex = value[0]; // Store first, or could store as array if needed
          if (value.length > 1) {
            newData.selectedPrizeIndices = value;
          }
        }
        break;
    }

    setCollectedData(newData);

    // Move to next selection or complete
    if (currentSelectionIndex < requirements.selections.length - 1) {
      setCurrentSelectionIndex(currentSelectionIndex + 1);
    } else {
      // All selections complete - use guard to prevent double completion
      if (!isCompleting) {
        setIsCompleting(true);
        setCurrentStep('complete');
        // Normalize all cardIds in actionData before submitting
        const normalizedActionData = normalizeActionDataCardIds(newData);
        onComplete(normalizedActionData);
        onClose();
      }
    }
  };

  // If no selections needed, this should have been handled by auto-submit useEffect
  // But as a safety check, return null if selections array is empty
  if (requirements.selections.length === 0) {
    return null;
  }

  const currentSelection = requirements.selections[currentSelectionIndex];
  // Prioritize the selection's targetPlayer (from effect) over the selectedTargetPlayer
  // This ensures we use the correct player based on the effect's target
  const targetPlayerForSelection = currentSelection?.targetPlayer 
    ? currentSelection.targetPlayer 
    : (selectedTargetPlayer || currentPlayerIdentifier);

  // Render coin flip modal
  if (currentStep === 'coinFlip' && coinFlipState) {
    return (
      <CoinFlipModal
        isOpen={true}
        coinFlipState={coinFlipState}
        onFlip={onCoinFlip || (() => {})}
        onClose={onClose}
        isFlipping={false}
      />
    );
  }

  // Render player selection modal
  if (currentStep === 'playerSelection') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Select Target Player
          </h3>
          <p className="text-gray-600 mb-4">
            Choose which player's Pokemon this trainer card will affect
          </p>

          <div className="space-y-3 mb-4">
            {requirements.allowedTargetPlayers.includes('PLAYER') && (
              <button
                onClick={() => handlePlayerSelection(currentPlayerIdentifier)}
                className="w-full px-4 py-3 rounded-lg text-left transition-colors border-2 bg-blue-50 border-blue-200 hover:bg-blue-100 hover:border-blue-300"
              >
                <div className="font-semibold text-gray-800">Your Pokemon</div>
                <div className="text-sm text-gray-600">Target your own Pokemon</div>
              </button>
            )}
            {requirements.allowedTargetPlayers.includes('OPPONENT') && (
              <button
                onClick={() =>
                  handlePlayerSelection(
                    currentPlayerIdentifier === PlayerIdentifier.PLAYER1
                      ? PlayerIdentifier.PLAYER2
                      : PlayerIdentifier.PLAYER1
                  )
                }
                className="w-full px-4 py-3 rounded-lg text-left transition-colors border-2 bg-red-50 border-red-200 hover:bg-red-100 hover:border-red-300"
              >
                <div className="font-semibold text-gray-800">Opponent's Pokemon</div>
                <div className="text-sm text-gray-600">Target opponent's Pokemon</div>
              </button>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render appropriate selection modal
  if (currentStep === 'cardSelection' && currentSelection && targetPlayerForSelection) {
    const commonProps = {
      isOpen: true,
      targetPlayer: targetPlayerForSelection,
      playerState,
      opponentState,
      playerCards,
      opponentCards,
      onClose: onClose, // Always allow cancel via X button
      allowMultiple: currentSelection.count > 1,
      maxSelections: currentSelection.count,
      onCardDoubleClick,
    };

    switch (currentSelection.type) {
      case TrainerSelectionType.BENCH_POKEMON:
        return (
          <BenchPokemonSelectionModal
            {...commonProps}
            target={currentSelection.target}
            onSelect={(pokemon) =>
              handleSelectionComplete(currentSelection, pokemon)
            }
            title="Select Pokemon"
            description={`Select ${currentSelection.count} Pokemon to target`}
          />
        );

      case TrainerSelectionType.ACTIVE_POKEMON_ENERGIES:
        return (
          <AttachedEnergiesSelectionModal
            {...commonProps}
            targetPokemon={selectedPokemonPosition || undefined}
            onSelect={(energyCardId) =>
              handleSelectionComplete(currentSelection, energyCardId)
            }
            title="Select Energy Card"
            description={`Select ${currentSelection.count} energy card(s) to target${selectedPokemonPosition ? ` from selected Pokemon` : ''}`}
          />
        );

      case TrainerSelectionType.DISCARD_PILE:
        // Use source property to determine which discard pile to show
        // source: DISCARD or undefined -> player's discard pile
        // source: OPPONENT_DISCARD -> opponent's discard pile
        const isOpponentDiscard = currentSelection.source === TrainerSource.OPPONENT_DISCARD;
        const discardPileCards = isOpponentDiscard
          ? (opponentState?.discardPile || [])
          : (playerState?.discardPile || []);
        
        const discardTitle = isOpponentDiscard
          ? "Select Card from Opponent's Discard Pile"
          : "Select Card from Discard Pile";
        
        return (
          <DiscardPileSelectionModal
            {...commonProps}
            discardPileCards={discardPileCards}
            onSelect={(cardIdOrArray) =>
              handleSelectionComplete(currentSelection, cardIdOrArray)
            }
            title={discardTitle}
            description={`Select ${currentSelection.count} card(s) from ${isOpponentDiscard ? "opponent's " : ""}discard pile`}
            cardTypeFilter={currentSelection.cardType}
          />
        );

      case TrainerSelectionType.DECK_CARDS:
        // Use source property (defaults to DECK for player's deck)
        // Future: Could support OPPONENT_DECK if needed
        const isOpponentDeck = currentSelection.source === TrainerSource.OPPONENT_DECK;
        const deckTitle = isOpponentDeck
          ? "Select Card from Opponent's Deck"
          : "Select Card from Deck";
        
        return (
          <DeckCardsSelectionModal
            {...commonProps}
            deckCards={[]} // Deck cards API integration pending
            onSelect={(cardId) =>
              handleSelectionComplete(currentSelection, cardId)
            }
            title={deckTitle}
            description={`Select ${currentSelection.count} card(s) from ${isOpponentDeck ? "opponent's " : ""}deck`}
            cardTypeFilter={currentSelection.cardType}
          />
        );

      case TrainerSelectionType.PLAYER_HAND:
      case TrainerSelectionType.OPPONENT_HAND:
        // Use source property to determine which hand to show
        // source: HAND or undefined -> player's hand
        // For EVOLVE_POKEMON, source is always HAND (player's hand)
        const isOpponentHand = currentSelection.type === TrainerSelectionType.OPPONENT_HAND;
        const handTitle = isOpponentHand
          ? "Select Card from Opponent's Hand"
          : currentSelection.source === TrainerSource.HAND && currentSelection.effectType === TrainerEffectType.EVOLVE_POKEMON
          ? "Select Evolution Card from Hand"
          : "Select Card from Hand";
        
        return (
          <HandCardsSelectionModal
            {...commonProps}
            excludeCardId={cardIdToUse} // Exclude the trainer card that triggered this selection
            onSelect={(cardId) =>
              handleSelectionComplete(currentSelection, cardId)
            }
            title={handTitle}
            description={`Select ${currentSelection.count} card(s) from ${isOpponentHand ? "opponent's " : ""}hand`}
            cardTypeFilter={currentSelection.cardType}
          />
        );

      case TrainerSelectionType.PRIZES:
        return (
          <PrizeCardsSelectionModal
            {...commonProps}
            onSelect={(prizeIndex) =>
              handleSelectionComplete(currentSelection, prizeIndex)
            }
            title="Select Prize Card"
            description={`Select ${currentSelection.count} prize card(s)`}
          />
        );

      default:
        return null;
    }
  }

  return null;
};

export default TrainerSelectionRouter;
