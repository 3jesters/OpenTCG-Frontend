/**
 * OpenTCG Frontend - Trainer Card Utilities
 * Utility functions for parsing trainer card effects and determining selection requirements
 */

import {
  TrainerEffect,
  TrainerEffectType,
  TrainerTarget,
} from '../../../../../types/card.types';
import { PlayerIdentifier } from '../../domain/types/match.types';

/**
 * Selection type for trainer cards
 */
export enum TrainerSelectionType {
  BENCH_POKEMON = 'BENCH_POKEMON',
  ACTIVE_POKEMON_ENERGIES = 'ACTIVE_POKEMON_ENERGIES',
  DISCARD_PILE = 'DISCARD_PILE',
  DECK_CARDS = 'DECK_CARDS',
  PLAYER_HAND = 'PLAYER_HAND',
  OPPONENT_HAND = 'OPPONENT_HAND',
  PRIZES = 'PRIZES',
}

/**
 * Required selection information
 */
export interface RequiredSelection {
  type: TrainerSelectionType;
  targetPlayer?: PlayerIdentifier; // Which player's cards to select from
  cardType?: 'Any' | 'ENERGY' | 'POKEMON' | 'Trainer' | 'Basic Pokemon' | 'Energy';
  count: number; // How many cards to select
  effectType: TrainerEffectType; // Which effect requires this selection
  target?: TrainerTarget; // TrainerTarget enum value for filtering (e.g., ACTIVE_YOURS, BENCHED_OPPONENTS)
  source?: string; // Source for card retrieval/movement effects (e.g., "DISCARD", "OPPONENT_DISCARD")
}

/**
 * Selection requirements for a trainer card
 */
export interface TrainerSelectionRequirements {
  needsPlayerSelection: boolean; // Whether to show player selection modal
  allowedTargetPlayers: ('PLAYER' | 'OPPONENT')[]; // Which players can be targeted
  selections: RequiredSelection[]; // All required selections in order
  needsCoinFlip: boolean; // Whether coin flip is required
}

/**
 * Determine if player selection can be skipped
 * Returns true if all effects target SELF/ALL_YOURS (no opponent targeting)
 */
export function shouldSkipPlayerSelection(effects: TrainerEffect[]): boolean {
  if (effects.length === 0) return true;

  const hasOpponentTargets = effects.some(
    (effect) =>
      effect.target === TrainerTarget.BENCHED_OPPONENTS ||
      effect.target === TrainerTarget.ALL_OPPONENTS
  );

  return !hasOpponentTargets;
}

/**
 * Get allowed target players from effects
 */
export function getAllowedTargetPlayers(
  effects: TrainerEffect[]
): ('PLAYER' | 'OPPONENT')[] {
  if (effects.length === 0) {
    return ['PLAYER']; // Default if no effects
  }

  const hasPlayerTargets = effects.some(
    (effect) =>
      effect.target === TrainerTarget.SELF ||
      effect.target === TrainerTarget.ALL_YOURS ||
      effect.target === TrainerTarget.ACTIVE_YOURS
  );

  const hasOpponentTargets = effects.some(
    (effect) =>
      effect.target === TrainerTarget.BENCHED_OPPONENTS ||
      effect.target === TrainerTarget.ALL_OPPONENTS
  );

  const allowed: ('PLAYER' | 'OPPONENT')[] = [];
  if (hasPlayerTargets) allowed.push('PLAYER');
  if (hasOpponentTargets) allowed.push('OPPONENT');

  return allowed.length > 0 ? allowed : ['PLAYER']; // Default to player if unclear
}

/**
 * Determine selection type needed for an effect
 */
function getSelectionTypeForEffect(
  effectType: TrainerEffectType,
  target: TrainerTarget
): TrainerSelectionType | null {
  switch (effectType) {
    case TrainerEffectType.SWITCH_ACTIVE:
    case TrainerEffectType.FORCE_SWITCH:
    case TrainerEffectType.RETURN_TO_HAND:
    case TrainerEffectType.EVOLVE_POKEMON:
    case TrainerEffectType.DEVOLVE_POKEMON:
    case TrainerEffectType.HEAL:
    case TrainerEffectType.CURE_STATUS:
    case TrainerEffectType.ATTACH_TO_POKEMON:
      return TrainerSelectionType.BENCH_POKEMON;

    case TrainerEffectType.DISCARD_ENERGY:
    case TrainerEffectType.REMOVE_ENERGY:
      // Note: These effects require TWO selections:
      // 1. First select Pokemon (handled separately in getRequiredCardSelections)
      // 2. Then select energy from that Pokemon
      return TrainerSelectionType.ACTIVE_POKEMON_ENERGIES;

    case TrainerEffectType.RETRIEVE_FROM_DISCARD:
    case TrainerEffectType.RETRIEVE_ENERGY:
      return TrainerSelectionType.DISCARD_PILE;

    case TrainerEffectType.SEARCH_DECK:
      return TrainerSelectionType.DECK_CARDS;

    case TrainerEffectType.LOOK_AT_DECK:
      // LOOK_AT_DECK is read-only, no selection needed
      return null;

    case TrainerEffectType.PUT_INTO_PLAY:
      // PUT_INTO_PLAY is handled specially in getRequiredCardSelections (two-step selection)
      return null;

    case TrainerEffectType.DISCARD_HAND:
    case TrainerEffectType.TRADE_CARDS:
      // Determine if player or opponent hand based on target
      if (
        target === TrainerTarget.SELF ||
        target === TrainerTarget.ALL_YOURS ||
        target === TrainerTarget.ACTIVE_YOURS
      ) {
        return TrainerSelectionType.PLAYER_HAND;
      }
      return TrainerSelectionType.OPPONENT_HAND;

    default:
      return null;
  }
}

/**
 * Determine target player for a selection based on effect target
 */
function getTargetPlayerForSelection(
  target: TrainerTarget,
  currentPlayerIdentifier: PlayerIdentifier
): PlayerIdentifier | undefined {
  switch (target) {
    case TrainerTarget.SELF:
    case TrainerTarget.ALL_YOURS:
    case TrainerTarget.ACTIVE_YOURS:
      return currentPlayerIdentifier;

    case TrainerTarget.BENCHED_OPPONENTS:
    case TrainerTarget.ALL_OPPONENTS:
      return currentPlayerIdentifier === PlayerIdentifier.PLAYER1
        ? PlayerIdentifier.PLAYER2
        : PlayerIdentifier.PLAYER1;

    default:
      return undefined;
  }
}

/**
 * Get all required card selections from trainer effects
 */
export function getRequiredCardSelections(
  effects: TrainerEffect[],
  currentPlayerIdentifier: PlayerIdentifier
): RequiredSelection[] {
  const selections: RequiredSelection[] = [];

  for (const effect of effects) {
    // PUT_INTO_PLAY requires special two-step selection:
    // 1. First select card from discard pile (player's or opponent's based on source)
    // 2. Then select bench position (player's or opponent's based on target)
    if (effect.effectType === TrainerEffectType.PUT_INTO_PLAY) {
      // Determine discard pile source
      const source = effect.source || 'DISCARD';
      const isOpponentDiscard = source === 'OPPONENT_DISCARD' || 
        (!effect.source && (
          effect.target === TrainerTarget.BENCHED_OPPONENTS ||
          effect.target === TrainerTarget.ALL_OPPONENTS
        ));
      
      const discardTargetPlayer = isOpponentDiscard
        ? (currentPlayerIdentifier === PlayerIdentifier.PLAYER1
            ? PlayerIdentifier.PLAYER2
            : PlayerIdentifier.PLAYER1)
        : currentPlayerIdentifier;

      // First selection: Discard pile
      selections.push({
        type: TrainerSelectionType.DISCARD_PILE,
        targetPlayer: discardTargetPlayer,
        cardType: effect.cardType,
        count: 1,
        effectType: effect.effectType,
        source: source,
      });

      // Second selection: Bench position
      const benchTargetPlayer = getTargetPlayerForSelection(
        effect.target,
        currentPlayerIdentifier
      );

      selections.push({
        type: TrainerSelectionType.BENCH_POKEMON,
        targetPlayer: benchTargetPlayer,
        cardType: effect.cardType,
        count: 1,
        effectType: effect.effectType,
        target: effect.target,
      });
    }
    // For REMOVE_ENERGY and DISCARD_ENERGY, we need TWO selections:
    // 1. First select which Pokemon (BENCH_POKEMON)
    // 2. Then select which energy card from that Pokemon (ACTIVE_POKEMON_ENERGIES)
    else if (
      effect.effectType === TrainerEffectType.REMOVE_ENERGY ||
      effect.effectType === TrainerEffectType.DISCARD_ENERGY
    ) {
      const targetPlayer = getTargetPlayerForSelection(
        effect.target,
        currentPlayerIdentifier
      );

      // First selection: Which Pokemon
      selections.push({
        type: TrainerSelectionType.BENCH_POKEMON,
        targetPlayer,
        cardType: effect.cardType,
        count: 1, // Select one Pokemon
        effectType: effect.effectType,
        target: effect.target,
      });

      // Second selection: Which energy from that Pokemon
      if (effect.value !== undefined && effect.value > 0) {
        selections.push({
          type: TrainerSelectionType.ACTIVE_POKEMON_ENERGIES,
          targetPlayer, // Same target player
          cardType: effect.cardType,
          count: effect.value,
          effectType: effect.effectType,
        });
      }
    } else {
      // For other effects, use the standard selection logic
      const selectionType = getSelectionTypeForEffect(
        effect.effectType,
        effect.target
      );

      // Some effects always require a selection even if value is not specified
      // Default to 1 if value is undefined
      const requiresSelection = selectionType !== null;
      const effectValue = effect.value !== undefined ? effect.value : 1;
      
      if (requiresSelection && effectValue > 0) {
        const targetPlayer = getTargetPlayerForSelection(
          effect.target,
          currentPlayerIdentifier
        );

        const selection: RequiredSelection = {
          type: selectionType,
          targetPlayer,
          cardType: effect.cardType,
          count: effectValue,
          effectType: effect.effectType,
        };

        // Add target for BENCH_POKEMON selections to enable filtering
        if (selectionType === TrainerSelectionType.BENCH_POKEMON) {
          selection.target = effect.target;
        }

        // Add source for DISCARD_PILE selections if specified
        if (selectionType === TrainerSelectionType.DISCARD_PILE && effect.source) {
          selection.source = effect.source;
        }

        selections.push(selection);
      }
    }
  }

  return selections;
}

/**
 * Get complete selection requirements for a trainer card
 */
export function getTrainerSelectionRequirements(
  effects: TrainerEffect[],
  currentPlayerIdentifier: PlayerIdentifier
): TrainerSelectionRequirements {
  const allowedTargetPlayers = getAllowedTargetPlayers(effects);
  // Only need player selection if BOTH player and opponent can be targeted
  // If only one side can be targeted, skip player selection
  const needsPlayerSelection = allowedTargetPlayers.length > 1;
  const selections = getRequiredCardSelections(effects, currentPlayerIdentifier);

  // Check if any effect might require coin flip (server will set coinFlipState)
  // For now, we'll assume server handles this, but we can check effect descriptions
  const needsCoinFlip = effects.some(
    (effect) =>
      effect.description.toLowerCase().includes('coin') ||
      effect.description.toLowerCase().includes('flip')
  );

  return {
    needsPlayerSelection,
    allowedTargetPlayers,
    selections,
    needsCoinFlip,
  };
}
