/**
 * OpenTCG Frontend - Ability Card Utilities
 * Utility functions for parsing ability effects and determining selection requirements
 */

import { AbilityEffect } from '../../../../../types/card.types';
import {
  AbilityEffectType,
  AbilityTarget,
  AbilitySource,
  AbilitySelector,
} from '../../../../../types/enums';
import { PlayerIdentifier, PokemonPosition } from '../../domain/types/match.types';
import { ActionData } from '../../../../../shared/types/common.types';
import { normalizeCardId, normalizeCardIds } from './cardIdUtils';

/**
 * Selection type for ability effects
 */
export enum AbilitySelectionType {
  BENCH_POKEMON = 'BENCH_POKEMON',
  ACTIVE_POKEMON = 'ACTIVE_POKEMON',
  OPPONENT_POKEMON = 'OPPONENT_POKEMON',
  HAND_CARDS = 'HAND_CARDS',
  DISCARD_PILE = 'DISCARD_PILE',
  DECK_CARDS = 'DECK_CARDS',
  ACTIVE_POKEMON_ENERGIES = 'ACTIVE_POKEMON_ENERGIES',
}

/**
 * Required selection information for ability effects
 */
export interface RequiredAbilitySelection {
  type: AbilitySelectionType;
  targetPlayer?: PlayerIdentifier; // Which player's cards/Pokemon to select from
  cardType?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
  pokemonType?: string; // Filter for Pokemon types
  energyType?: string; // Filter for energy card types
  count: number | 'all'; // How many cards/Pokemon to select
  effectType: AbilityEffectType; // Which effect requires this selection
  target?: AbilityTarget; // AbilityTarget enum value for filtering
  source?: AbilitySource; // Source for card retrieval/movement effects
  sourcePokemonTarget?: AbilityTarget; // Pass through sourcePokemonTarget from effect
  isSourceSelection?: boolean; // True if this is source Pokemon selection for ENERGY_ACCELERATION
  selector?: AbilitySelector; // How cards are selected (CHOICE or RANDOM)
}

/**
 * Selection requirements for an ability
 */
export interface AbilitySelectionRequirements {
  needsModal: boolean; // Whether any modal is needed
  selections: RequiredAbilitySelection[]; // All required selections in order
}

/**
 * Determine if an ability needs user input (modal)
 * Based on activationType and effects array
 */
export function needsAbilityModal(
  activationType: string,
  effects?: AbilityEffect[]
): boolean {
  // PASSIVE and TRIGGERED abilities don't need modals
  if (activationType === 'PASSIVE' || activationType === 'TRIGGERED') {
    return false;
  }

  // ACTIVATED abilities need modals if they have effects that require input
  if (activationType === 'ACTIVATED') {
    if (!effects || effects.length === 0) {
      return false;
    }

    // Check if any effect requires user input
    return effects.some((effect) => {
      switch (effect.effectType) {
        case AbilityEffectType.ENERGY_ACCELERATION:
          // Needs modal if source is HAND, DISCARD, or SELF, or target is not SELF
          return (
            (effect.source === AbilitySource.HAND ||
              effect.source === AbilitySource.DISCARD ||
              effect.source === AbilitySource.SELF) ||
            effect.target !== AbilityTarget.SELF
          );

        case AbilityEffectType.HEAL:
          // Needs modal if target is not SELF
          return effect.target !== AbilityTarget.SELF;

        case AbilityEffectType.SEARCH_DECK:
          // Always needs modal (unless selector is RANDOM)
          return effect.selector !== AbilitySelector.RANDOM;

        case AbilityEffectType.RETRIEVE_FROM_DISCARD:
          // Always needs modal (unless selector is RANDOM)
          return effect.selector !== AbilitySelector.RANDOM;

        case AbilityEffectType.ATTACH_FROM_DISCARD:
          // Always needs modal
          return true;

        case AbilityEffectType.DISCARD_FROM_HAND:
          // Always needs modal (unless selector is RANDOM)
          return effect.selector !== AbilitySelector.RANDOM;

        case AbilityEffectType.SWITCH_POKEMON:
          // Always needs modal
          return true;

        case AbilityEffectType.STATUS_CONDITION:
          // Needs modal if target is not DEFENDING
          return effect.target !== AbilityTarget.DEFENDING;

        // Passive effects don't need modals
        case AbilityEffectType.DRAW_CARDS:
        case AbilityEffectType.BOOST_ATTACK:
        case AbilityEffectType.BOOST_HP:
        case AbilityEffectType.PREVENT_DAMAGE:
        case AbilityEffectType.REDUCE_DAMAGE:
          return false;

        default:
          return false;
      }
    });
  }

  return false;
}

/**
 * Determine selection type needed for an ability effect
 */
function getSelectionTypeForAbilityEffect(
  effectType: AbilityEffectType,
  target: AbilityTarget,
  source?: AbilitySource
): AbilitySelectionType | null {
  switch (effectType) {
    case AbilityEffectType.ENERGY_ACCELERATION:
      // If source is HAND or DISCARD, need card selection
      if (source === AbilitySource.HAND) {
        return AbilitySelectionType.HAND_CARDS;
      }
      if (source === AbilitySource.DISCARD) {
        return AbilitySelectionType.DISCARD_PILE;
      }
      // If target is not SELF, need Pokemon selection
      if (target !== AbilityTarget.SELF) {
        return AbilitySelectionType.BENCH_POKEMON;
      }
      return null;

    case AbilityEffectType.HEAL:
      // If target is not SELF, need Pokemon selection
      if (target !== AbilityTarget.SELF) {
        return AbilitySelectionType.BENCH_POKEMON;
      }
      return null;

    case AbilityEffectType.SEARCH_DECK:
      return AbilitySelectionType.DECK_CARDS;

    case AbilityEffectType.RETRIEVE_FROM_DISCARD:
      return AbilitySelectionType.DISCARD_PILE;

    case AbilityEffectType.ATTACH_FROM_DISCARD:
      // Need discard selection, then possibly Pokemon selection
      return AbilitySelectionType.DISCARD_PILE;

    case AbilityEffectType.DISCARD_FROM_HAND:
      return AbilitySelectionType.HAND_CARDS;

    case AbilityEffectType.SWITCH_POKEMON:
      return AbilitySelectionType.BENCH_POKEMON;

    case AbilityEffectType.STATUS_CONDITION:
      // If target is not DEFENDING, need opponent Pokemon selection
      if (target !== AbilityTarget.DEFENDING) {
        return AbilitySelectionType.OPPONENT_POKEMON;
      }
      return null;

    // Passive effects don't need selections
    case AbilityEffectType.DRAW_CARDS:
    case AbilityEffectType.BOOST_ATTACK:
    case AbilityEffectType.BOOST_HP:
    case AbilityEffectType.PREVENT_DAMAGE:
    case AbilityEffectType.REDUCE_DAMAGE:
      return null;

    default:
      return null;
  }
}

/**
 * Get all required selections from ability effects
 */
export function getRequiredAbilitySelections(
  effects: AbilityEffect[],
  currentPlayerIdentifier: PlayerIdentifier
): RequiredAbilitySelection[] {
  const selections: RequiredAbilitySelection[] = [];

  for (const effect of effects) {
    const selectionType = getSelectionTypeForAbilityEffect(
      effect.effectType,
      effect.target,
      effect.source
    );

    if (selectionType === null) {
      continue; // No selection needed for this effect
    }

    // Determine count
    const count = effect.count !== undefined ? effect.count : 1;

    // Determine target player
    let targetPlayer: PlayerIdentifier | undefined;
    switch (effect.target) {
      case AbilityTarget.SELF:
      case AbilityTarget.ALL_YOURS:
      case AbilityTarget.ACTIVE:
      case AbilityTarget.BENCHED_YOURS:
        targetPlayer = currentPlayerIdentifier;
        break;
      case AbilityTarget.DEFENDING:
      case AbilityTarget.OPPONENT_ACTIVE:
      case AbilityTarget.OPPONENT_BENCH:
        targetPlayer =
          currentPlayerIdentifier === PlayerIdentifier.PLAYER1
            ? PlayerIdentifier.PLAYER2
            : PlayerIdentifier.PLAYER1;
        break;
      default:
        targetPlayer = currentPlayerIdentifier;
    }

    // Handle effects that require multiple selections
    if (effect.effectType === AbilityEffectType.ENERGY_ACCELERATION) {
      // First selection: Cards from HAND, DISCARD, or SELF (attached energies)
      if (
        effect.source === AbilitySource.HAND ||
        effect.source === AbilitySource.DISCARD
      ) {
        selections.push({
          type:
            effect.source === AbilitySource.HAND
              ? AbilitySelectionType.HAND_CARDS
              : AbilitySelectionType.DISCARD_PILE,
          targetPlayer: currentPlayerIdentifier,
          cardType: 'ENERGY',
          energyType: effect.energyType,
          count: count,
          effectType: effect.effectType,
          target: effect.target,
          source: effect.source,
        });
      } else if (effect.source === AbilitySource.SELF) {
        // Check if we need to select which Pokemon to take energy from
        const sourcePokemonTarget = effect.sourcePokemonTarget || AbilityTarget.SELF;
        
        if (sourcePokemonTarget !== AbilityTarget.SELF) {
          // Step 1: Select Pokemon to take energy from
          selections.push({
            type: AbilitySelectionType.BENCH_POKEMON,
            targetPlayer: currentPlayerIdentifier,
            pokemonType: effect.sourcePokemonType || effect.pokemonType,
            count: 1,
            effectType: effect.effectType,
            target: sourcePokemonTarget,
            source: effect.source,
            sourcePokemonTarget: sourcePokemonTarget,
            isSourceSelection: true,
          });
        }
        
        // Step 2: Select energy cards from the selected Pokemon (or ability user if sourcePokemonTarget is SELF)
        selections.push({
          type: AbilitySelectionType.ACTIVE_POKEMON_ENERGIES,
          targetPlayer: currentPlayerIdentifier,
          cardType: 'ENERGY',
          energyType: effect.energyType,
          count: count,
          effectType: effect.effectType,
          target: effect.target,
          source: effect.source,
          sourcePokemonTarget: sourcePokemonTarget,
        });
      }

      // Step 3: Target Pokemon (if target is not SELF)
      // When target is SELF, no Pokemon selection needed - energy attaches to itself
      if (effect.target !== AbilityTarget.SELF) {
        selections.push({
          type: AbilitySelectionType.BENCH_POKEMON,
          targetPlayer: currentPlayerIdentifier,
          pokemonType: effect.targetPokemonType,
          count: 1,
          effectType: effect.effectType,
          target: effect.target,
        });
      }
    } else if (effect.effectType === AbilityEffectType.ATTACH_FROM_DISCARD) {
      // First selection: Energy cards from discard
      selections.push({
        type: AbilitySelectionType.DISCARD_PILE,
        targetPlayer: currentPlayerIdentifier,
        cardType: 'ENERGY',
        energyType: effect.energyType,
        count: count,
        effectType: effect.effectType,
        source: AbilitySource.DISCARD,
      });

      // Second selection: Target Pokemon (if target is not SELF)
      if (effect.target !== AbilityTarget.SELF) {
        selections.push({
          type: AbilitySelectionType.BENCH_POKEMON,
          targetPlayer: currentPlayerIdentifier,
          pokemonType: effect.targetPokemonType,
          count: 1,
          effectType: effect.effectType,
          target: effect.target,
        });
      }
    } else {
      // Single selection effect
      const selection: RequiredAbilitySelection = {
        type: selectionType,
        targetPlayer,
        count: count,
        effectType: effect.effectType,
        target: effect.target,
      };

      // Add filters based on effect properties
      if (effect.cardType) {
        selection.cardType = effect.cardType;
      }
      if (effect.pokemonType) {
        selection.pokemonType = effect.pokemonType;
      }
      if (effect.energyType) {
        selection.energyType = effect.energyType;
      }
      if (effect.source) {
        selection.source = effect.source;
      }
      if (effect.selector) {
        selection.selector = effect.selector;
      }

      selections.push(selection);
    }
  }

  return selections;
}

/**
 * Get complete selection requirements for an ability
 */
export function getAbilitySelectionRequirements(
  activationType: string,
  effects?: AbilityEffect[],
  currentPlayerIdentifier?: PlayerIdentifier
): AbilitySelectionRequirements {
  const needsModal = needsAbilityModal(activationType, effects);

  if (!needsModal || !effects || !currentPlayerIdentifier) {
    return {
      needsModal: false,
      selections: [],
    };
  }

  const selections = getRequiredAbilitySelections(
    effects,
    currentPlayerIdentifier
  );

  return {
    needsModal: selections.length > 0,
    selections,
  };
}

/**
 * Build actionData for USE_ABILITY action based on effect type and selections
 */
export function buildAbilityActionData(
  cardId: string,
  target: PokemonPosition,
  effect: AbilityEffect,
  selections?: {
    selectedCardIds?: string[];
    targetPokemon?: PokemonPosition;
    sourcePokemon?: PokemonPosition;
    benchPosition?: PokemonPosition;
    handCardIds?: string[];
  }
): ActionData {
  const actionData: ActionData = {
    cardId: normalizeCardId(cardId),
    target,
  };

  switch (effect.effectType) {
    case AbilityEffectType.ENERGY_ACCELERATION:
      if (selections?.targetPokemon) {
        actionData.targetPokemon = selections.targetPokemon;
      }
      if (selections?.sourcePokemon) {
        actionData.sourcePokemon = selections.sourcePokemon;
      }
      if (selections?.selectedCardIds && selections.selectedCardIds.length > 0) {
        actionData.selectedCardIds = normalizeCardIds(selections.selectedCardIds);
      }
      break;

    case AbilityEffectType.HEAL:
      if (selections?.targetPokemon) {
        actionData.targetPokemon = selections.targetPokemon;
      }
      break;

    case AbilityEffectType.SEARCH_DECK:
      if (selections?.selectedCardIds) {
        actionData.selectedCardIds = normalizeCardIds(selections.selectedCardIds);
      }
      break;

    case AbilityEffectType.RETRIEVE_FROM_DISCARD:
      if (selections?.selectedCardIds) {
        actionData.selectedCardIds = normalizeCardIds(selections.selectedCardIds);
      }
      break;

    case AbilityEffectType.ATTACH_FROM_DISCARD:
      if (selections?.selectedCardIds) {
        actionData.selectedCardIds = normalizeCardIds(selections.selectedCardIds);
      }
      if (selections?.targetPokemon) {
        actionData.targetPokemon = selections.targetPokemon;
      }
      break;

    case AbilityEffectType.DISCARD_FROM_HAND:
      if (selections?.handCardIds) {
        actionData.handCardIds = normalizeCardIds(selections.handCardIds);
      }
      break;

    case AbilityEffectType.SWITCH_POKEMON:
      if (selections?.benchPosition) {
        actionData.benchPosition = selections.benchPosition;
      }
      break;

    case AbilityEffectType.STATUS_CONDITION:
      if (selections?.targetPokemon) {
        actionData.targetPokemon = selections.targetPokemon;
      }
      break;

    // Passive effects don't need additional data
    case AbilityEffectType.DRAW_CARDS:
    case AbilityEffectType.BOOST_ATTACK:
    case AbilityEffectType.BOOST_HP:
    case AbilityEffectType.PREVENT_DAMAGE:
    case AbilityEffectType.REDUCE_DAMAGE:
      // No additional data needed
      break;
  }

  return actionData;
}
