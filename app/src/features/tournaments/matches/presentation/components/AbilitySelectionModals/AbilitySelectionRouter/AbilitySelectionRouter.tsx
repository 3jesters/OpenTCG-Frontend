/**
 * OpenTCG Frontend - Ability Selection Router
 * Central component that orchestrates selection modals for ability effects
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  PlayerState,
  OpponentState,
  PokemonPosition,
} from '../../../../domain/types/match.types';
import { CardDetail } from '../../../../../../../types';
import { ActionData } from '../../../../../../../shared/types/common.types';
import {
  getAbilitySelectionRequirements,
  AbilitySelectionType,
  RequiredAbilitySelection,
  buildAbilityActionData,
} from '../../../../application/utils/abilityCardUtils';
import { AbilityEffectType } from '../../../../../../../types/enums';
import { BenchPokemonSelectionModal } from '../../TrainerSelectionModals/BenchPokemonSelectionModal';
import { DiscardPileSelectionModal } from '../../TrainerSelectionModals/DiscardPileSelectionModal';
import { DeckCardsSelectionModal } from '../../TrainerSelectionModals/DeckCardsSelectionModal';
import { HandCardsSelectionModal } from '../../TrainerSelectionModals/HandCardsSelectionModal';
import { AttachedEnergiesSelectionModal } from '../../TrainerSelectionModals/AttachedEnergiesSelectionModal';
import { useMatchContext } from '../../../../application/state/MatchContext';

interface AbilitySelectionRouterProps {
  isOpen: boolean;
  pokemonCard: CardDetail;
  pokemonPosition: PokemonPosition;
  playerState?: PlayerState;
  opponentState?: OpponentState;
  playerCards?: Map<string, CardDetail>;
  opponentCards?: Map<string, CardDetail>;
  onComplete: (actionData: ActionData) => void;
  onClose: () => void;
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-clicking cards to show details
}

export const AbilitySelectionRouter: React.FC<AbilitySelectionRouterProps> = ({
  isOpen,
  pokemonCard,
  pokemonPosition,
  playerState,
  opponentState,
  playerCards,
  opponentCards,
  onComplete,
  onClose,
  onCardDoubleClick,
}) => {
  const { currentPlayerIdentifier } = useMatchContext();
  const [currentSelectionIndex, setCurrentSelectionIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const accumulatedHandCardsRef = useRef<string[]>([]);
  const processingHandSelectionRef = useRef(false);
  const accumulatedEnergiesRef = useRef<string[]>([]);
  const processingEnergySelectionRef = useRef(false);
  const [collectedSelections, setCollectedSelections] = useState<{
    selectedCardIds?: string[];
    targetPokemon?: PokemonPosition;
    sourcePokemon?: PokemonPosition;
    benchPosition?: PokemonPosition;
    handCardIds?: string[];
  }>({});

  // Get selection requirements
  const requirements =
    pokemonCard.ability && currentPlayerIdentifier
      ? getAbilitySelectionRequirements(
          pokemonCard.ability.activationType,
          pokemonCard.ability.effects,
          currentPlayerIdentifier
        )
      : null;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setCurrentSelectionIndex(0);
      setIsCompleting(false);
      setCollectedSelections({});
      accumulatedHandCardsRef.current = [];
      processingHandSelectionRef.current = false;
      accumulatedEnergiesRef.current = [];
      processingEnergySelectionRef.current = false;
    }
  }, [isOpen]);

  if (!isOpen || !requirements || !currentPlayerIdentifier || !pokemonCard.ability) {
    return null;
  }

  // If no modal needed, submit immediately
  if (!requirements.needsModal || requirements.selections.length === 0) {
    const effect = pokemonCard.ability.effects?.[0];
    if (effect) {
      const actionData = buildAbilityActionData(
        pokemonCard.cardId,
        pokemonPosition,
        effect,
        {}
      );
      onComplete(actionData);
      onClose();
    }
    return null;
  }

  const currentSelection = requirements.selections[currentSelectionIndex];
  if (!currentSelection) {
    return null;
  }

  const handleSelectionComplete = (
    selection: RequiredAbilitySelection,
    value:
      | string
      | string[]
      | { instanceId: string; position: PokemonPosition }
      | Array<{ instanceId: string; position: PokemonPosition }>
  ) => {
    const newSelections = { ...collectedSelections };

    // Store selection based on type
    switch (selection.type) {
      case AbilitySelectionType.BENCH_POKEMON:
      case AbilitySelectionType.ACTIVE_POKEMON:
        // value should be { instanceId, position } or array
        if (typeof value === 'object' && !Array.isArray(value) && 'instanceId' in value) {
          const pokemonData = value as { instanceId: string; position: PokemonPosition };
          if (selection.effectType === AbilityEffectType.SWITCH_POKEMON) {
            newSelections.benchPosition = pokemonData.position;
          } else if (selection.isSourceSelection) {
            // This is source Pokemon selection for ENERGY_ACCELERATION
            newSelections.sourcePokemon = pokemonData.position;
          } else {
            newSelections.targetPokemon = pokemonData.position;
          }
        } else if (
          Array.isArray(value) &&
          value.length > 0 &&
          typeof value[0] === 'object' &&
          'instanceId' in value[0]
        ) {
          const pokemonArray = value as Array<{
            instanceId: string;
            position: PokemonPosition;
          }>;
          if (pokemonArray[0]) {
            if (selection.effectType === AbilityEffectType.SWITCH_POKEMON) {
              newSelections.benchPosition = pokemonArray[0].position;
            } else if (selection.isSourceSelection) {
              // This is source Pokemon selection for ENERGY_ACCELERATION
              newSelections.sourcePokemon = pokemonArray[0].position;
            } else {
              newSelections.targetPokemon = pokemonArray[0].position;
            }
          }
        }
        break;

      case AbilitySelectionType.OPPONENT_POKEMON:
        // Similar to BENCH_POKEMON but for opponent
        if (typeof value === 'object' && !Array.isArray(value) && 'instanceId' in value) {
          const pokemonData = value as { instanceId: string; position: PokemonPosition };
          newSelections.targetPokemon = pokemonData.position;
        } else if (
          Array.isArray(value) &&
          value.length > 0 &&
          typeof value[0] === 'object' &&
          'instanceId' in value[0]
        ) {
          const pokemonArray = value as Array<{
            instanceId: string;
            position: PokemonPosition;
          }>;
          if (pokemonArray[0]) {
            newSelections.targetPokemon = pokemonArray[0].position;
          }
        }
        break;

      case AbilitySelectionType.DISCARD_PILE:
        // value should be cardId or array of cardIds
        if (typeof value === 'string') {
          newSelections.selectedCardIds = [value];
        } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
          newSelections.selectedCardIds = value as string[];
        }
        break;

      case AbilitySelectionType.DECK_CARDS:
        // value should be cardId or array of cardIds
        if (typeof value === 'string') {
          newSelections.selectedCardIds = [value];
        } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
          newSelections.selectedCardIds = value as string[];
        }
        break;

      case AbilitySelectionType.HAND_CARDS:
        // For DISCARD_FROM_HAND, use handCardIds
        if (selection.effectType === AbilityEffectType.DISCARD_FROM_HAND) {
          if (typeof value === 'string') {
            newSelections.handCardIds = [value];
          } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
            newSelections.handCardIds = value as string[];
          }
        } else {
          // For other hand selections, use selectedCardIds
          if (typeof value === 'string') {
            newSelections.selectedCardIds = [value];
          } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
            newSelections.selectedCardIds = value as string[];
          }
        }
        break;

      case AbilitySelectionType.ACTIVE_POKEMON_ENERGIES:
        // value should be energyCardId or array of energyCardIds
        if (typeof value === 'string') {
          newSelections.selectedCardIds = [value];
        } else if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
          newSelections.selectedCardIds = value as string[];
        }
        break;
    }

    setCollectedSelections(newSelections);

    // Move to next selection or complete
    if (currentSelectionIndex < requirements.selections.length - 1) {
      setCurrentSelectionIndex(currentSelectionIndex + 1);
    } else {
      // All selections complete
      if (!isCompleting && pokemonCard.ability) {
        setIsCompleting(true);
        const effect = pokemonCard.ability.effects?.[0];
        if (effect) {
          const actionData = buildAbilityActionData(
            pokemonCard.cardId,
            pokemonPosition,
            effect,
            newSelections
          );
          onComplete(actionData);
          onClose();
        }
      }
    }
  };

  const targetPlayerForSelection = currentSelection?.targetPlayer || currentPlayerIdentifier;

  // Render appropriate modal based on selection type
  if (!currentSelection) {
    return null;
  }

  switch (currentSelection.type) {
    case AbilitySelectionType.BENCH_POKEMON:
    case AbilitySelectionType.ACTIVE_POKEMON:
      return (
        <BenchPokemonSelectionModal
          isOpen={true}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          targetPlayer={targetPlayerForSelection}
          title={
            currentSelection.effectType === AbilityEffectType.SWITCH_POKEMON
              ? 'Select Pokemon to switch with'
              : currentSelection.isSourceSelection
              ? 'Select Pokemon to take energy from'
              : 'Select target Pokemon'
          }
          description={
            currentSelection.isSourceSelection
              ? 'Select a Pokemon to take energy from'
              : currentSelection.effectType === AbilityEffectType.ENERGY_ACCELERATION
              ? 'Select a Pokemon to attach energy to'
              : currentSelection.effectType === AbilityEffectType.HEAL
              ? 'Select a Pokemon to heal'
              : 'Select a Pokemon'
          }
          maxSelections={typeof currentSelection.count === 'number' ? currentSelection.count : 1}
          allowMultiple={typeof currentSelection.count === 'number' && currentSelection.count > 1}
          onSelect={(value: { instanceId: string; position: PokemonPosition } | Array<{ instanceId: string; position: PokemonPosition }>) => {
            if (currentSelection) {
              handleSelectionComplete(currentSelection, value);
            }
          }}
          onClose={onClose}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    case AbilitySelectionType.OPPONENT_POKEMON:
      return (
        <BenchPokemonSelectionModal
          isOpen={true}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          targetPlayer={targetPlayerForSelection}
          title="Select opponent Pokemon"
          description="Select an opponent Pokemon to affect"
          maxSelections={1}
          onSelect={(value: { instanceId: string; position: PokemonPosition } | Array<{ instanceId: string; position: PokemonPosition }>) => {
            if (currentSelection) {
              handleSelectionComplete(currentSelection, value);
            }
          }}
          onClose={onClose}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    case AbilitySelectionType.DISCARD_PILE:
      return (
        <DiscardPileSelectionModal
          isOpen={true}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          targetPlayer={targetPlayerForSelection}
          title="Select cards from discard pile"
          description={
            currentSelection.effectType === AbilityEffectType.ATTACH_FROM_DISCARD
              ? 'Select energy cards to attach'
              : 'Select cards to retrieve'
          }
          cardTypeFilter={currentSelection.cardType}
          allowMultiple={currentSelection.count === 'all' || (typeof currentSelection.count === 'number' && currentSelection.count > 1)}
          maxSelections={
            typeof currentSelection.count === 'number'
              ? currentSelection.count
              : currentSelection.count === 'all'
              ? 999
              : 1
          }
          onSelect={(value: string | string[]) => {
            if (currentSelection) {
              handleSelectionComplete(currentSelection, value);
            }
          }}
          onClose={onClose}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    case AbilitySelectionType.DECK_CARDS:
      return (
        <DeckCardsSelectionModal
          isOpen={true}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          targetPlayer={targetPlayerForSelection}
          title="Search deck"
          description="Select cards from your deck"
          cardTypeFilter={currentSelection.cardType}
          allowMultiple={currentSelection.count === 'all' || (typeof currentSelection.count === 'number' && currentSelection.count > 1)}
          maxSelections={
            typeof currentSelection.count === 'number'
              ? currentSelection.count
              : currentSelection.count === 'all'
              ? 999
              : 1
          }
          onSelect={(value: string | string[]) => {
            if (currentSelection) {
              handleSelectionComplete(currentSelection, value);
            }
          }}
          onClose={onClose}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    case AbilitySelectionType.HAND_CARDS:
      const isMultiple = currentSelection.count === 'all' || (typeof currentSelection.count === 'number' && currentSelection.count > 1);
      return (
        <HandCardsSelectionModal
          isOpen={true}
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          targetPlayer={targetPlayerForSelection}
          title="Select cards from hand"
          onCardDoubleClick={onCardDoubleClick}
          description={
            currentSelection.effectType === AbilityEffectType.DISCARD_FROM_HAND
              ? 'Select cards to discard'
              : 'Select cards from hand'
          }
          cardTypeFilter={currentSelection.cardType}
          allowMultiple={isMultiple}
          maxSelections={
            typeof currentSelection.count === 'number'
              ? currentSelection.count
              : currentSelection.count === 'all'
              ? 999
              : 1
          }
          onSelect={(cardId: string) => {
            if (!currentSelection) return;
            
            if (isMultiple) {
              // Accumulate selections for multiple
              // HandCardsSelectionModal calls onSelect for each card synchronously when Confirm is clicked
              if (!accumulatedHandCardsRef.current.includes(cardId)) {
                accumulatedHandCardsRef.current.push(cardId);
              }
              
              // Process after all synchronous calls are done
              if (!processingHandSelectionRef.current) {
                processingHandSelectionRef.current = true;
                setTimeout(() => {
                  const cards = [...accumulatedHandCardsRef.current];
                  accumulatedHandCardsRef.current = [];
                  processingHandSelectionRef.current = false;
                  if (cards.length > 0 && currentSelection) {
                    handleSelectionComplete(currentSelection, cards);
                  }
                }, 0);
              }
            } else {
              // Single selection
              handleSelectionComplete(currentSelection, cardId);
            }
          }}
          onClose={onClose}
        />
      );

    case AbilitySelectionType.ACTIVE_POKEMON_ENERGIES:
      const isMultipleEnergies = currentSelection.count === 'all' || (typeof currentSelection.count === 'number' && currentSelection.count > 1);
      // Use selected source Pokemon if available, otherwise fall back to ability user
      const energySourcePokemon = collectedSelections.sourcePokemon || pokemonPosition;
      return (
        <AttachedEnergiesSelectionModal
          isOpen={true}
          targetPlayer={targetPlayerForSelection}
          targetPokemon={energySourcePokemon} // Show energies from selected source Pokemon or ability user
          playerState={playerState}
          opponentState={opponentState}
          playerCards={playerCards}
          opponentCards={opponentCards}
          title="Select Energy Card"
          description={
            typeof currentSelection.count === 'number' && currentSelection.count > 1
              ? `Select ${currentSelection.count} energy card(s) to move`
              : 'Select an energy card to move'
          }
          allowMultiple={isMultipleEnergies}
          maxSelections={
            typeof currentSelection.count === 'number'
              ? currentSelection.count
              : currentSelection.count === 'all'
              ? 999
              : 1
          }
          onSelect={(energyCardId: string) => {
            if (!currentSelection) return;
            
            if (isMultipleEnergies) {
              // Accumulate selections for multiple
              // AttachedEnergiesSelectionModal calls onSelect for each card synchronously when Confirm is clicked
              if (!accumulatedEnergiesRef.current.includes(energyCardId)) {
                accumulatedEnergiesRef.current.push(energyCardId);
              }
              
              // Process after all synchronous calls are done
              if (!processingEnergySelectionRef.current) {
                processingEnergySelectionRef.current = true;
                setTimeout(() => {
                  const energies = [...accumulatedEnergiesRef.current];
                  accumulatedEnergiesRef.current = [];
                  processingEnergySelectionRef.current = false;
                  if (energies.length > 0 && currentSelection) {
                    handleSelectionComplete(currentSelection, energies);
                  }
                }, 0);
              }
            } else {
              // Single selection
              handleSelectionComplete(currentSelection, energyCardId);
            }
          }}
          onClose={onClose}
          onCardDoubleClick={onCardDoubleClick}
        />
      );

    default:
      return null;
  }
};
