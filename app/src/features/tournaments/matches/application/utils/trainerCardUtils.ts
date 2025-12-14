/**
 * OpenTCG Frontend - Trainer Card Utilities
 * Utility functions for parsing trainer card effects and determining selection requirements
 */

import {
  TrainerEffect,
  TrainerEffectType,
  TrainerTarget,
} from '../../../../../types/card.types';
import { TrainerSource } from '../../../../../types/enums';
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
  source?: TrainerSource; // Source for card retrieval/movement effects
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
      effect.target === TrainerTarget.ACTIVE_YOURS ||
      effect.target === TrainerTarget.BENCHED_YOURS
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
 * Determine selection type needed for an effect based on effect type and source property
 * Uses the source property from the effect metadata to determine which modal to show
 */
function getSelectionTypeForEffect(
  effectType: TrainerEffectType,
  target: TrainerTarget,
  source?: TrainerSource
): TrainerSelectionType | null {
  switch (effectType) {
    case TrainerEffectType.SWITCH_ACTIVE:
    case TrainerEffectType.FORCE_SWITCH:
    case TrainerEffectType.RETURN_TO_HAND:
    case TrainerEffectType.RETURN_TO_DECK:
    case TrainerEffectType.DEVOLVE_POKEMON:
    case TrainerEffectType.HEAL:
    case TrainerEffectType.CURE_STATUS:
    case TrainerEffectType.ATTACH_TO_POKEMON:
      return TrainerSelectionType.BENCH_POKEMON;

    case TrainerEffectType.EVOLVE_POKEMON:
      // EVOLVE_POKEMON requires evolution card from HAND (source is required)
      // First selection is Pokemon to evolve (BENCH_POKEMON), handled separately
      // Second selection is evolution card from hand (PLAYER_HAND)
      // This function returns the card selection type, not the Pokemon selection
      if (source === TrainerSource.HAND || !source) {
        // Default to HAND if source not specified (required per guide)
        return TrainerSelectionType.PLAYER_HAND;
      }
      return null;

    case TrainerEffectType.DISCARD_ENERGY:
    case TrainerEffectType.REMOVE_ENERGY:
      // Note: These effects require TWO selections:
      // 1. First select Pokemon (handled separately in getRequiredCardSelections)
      // 2. Then select energy from that Pokemon
      return TrainerSelectionType.ACTIVE_POKEMON_ENERGIES;

    case TrainerEffectType.RETRIEVE_FROM_DISCARD:
    case TrainerEffectType.RETRIEVE_ENERGY:
      // Use source property to determine which discard pile
      // Defaults to DISCARD (player's discard) if not specified
      if (source === TrainerSource.OPPONENT_DISCARD) {
        return TrainerSelectionType.DISCARD_PILE; // Still DISCARD_PILE type, but from opponent
      }
      // Default to player's discard pile
      return TrainerSelectionType.DISCARD_PILE;

    case TrainerEffectType.SEARCH_DECK:
      // Use source property, defaults to DECK (player's deck)
      if (source === TrainerSource.DECK || !source) {
        return TrainerSelectionType.DECK_CARDS;
      }
      // Future: Could support OPPONENT_DECK
      return TrainerSelectionType.DECK_CARDS;

    case TrainerEffectType.LOOK_AT_DECK:
      // LOOK_AT_DECK is read-only, no selection needed
      return null;

    case TrainerEffectType.PUT_INTO_PLAY:
      // PUT_INTO_PLAY is handled specially in getRequiredCardSelections (two-step selection)
      // Uses source to determine if card comes from HAND, DISCARD, or OPPONENT_DISCARD
      return null;

    case TrainerEffectType.DISCARD_HAND:
    case TrainerEffectType.TRADE_CARDS:
      // Determine if player or opponent hand based on target
      if (
        target === TrainerTarget.SELF ||
        target === TrainerTarget.ALL_YOURS ||
        target === TrainerTarget.ACTIVE_YOURS ||
        target === TrainerTarget.BENCHED_YOURS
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
    case TrainerTarget.BENCHED_YOURS:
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
    // PUT_INTO_PLAY requires special handling based on source:
    // - source: "HAND" -> Card is played directly (no selection needed, handled by server)
    // - source: "DISCARD" or "OPPONENT_DISCARD" -> Two-step selection:
    //   1. Select card from discard pile
    //   2. Select bench position
    if (effect.effectType === TrainerEffectType.PUT_INTO_PLAY) {
      const source = effect.source || TrainerSource.DISCARD;
      
      // If source is HAND, card is played directly from hand (no selection needed)
      // The server handles this automatically - just need to select bench position if needed
      if (source === TrainerSource.HAND) {
        // Only need to select bench position if target requires it
        const benchTargetPlayer = getTargetPlayerForSelection(
          effect.target,
          currentPlayerIdentifier
        );

        if (benchTargetPlayer && effect.target !== TrainerTarget.SELF) {
          selections.push({
            type: TrainerSelectionType.BENCH_POKEMON,
            targetPlayer: benchTargetPlayer,
            cardType: effect.cardType,
            count: 1,
            effectType: effect.effectType,
            target: effect.target,
            source: source,
          });
        }
        // If target is SELF, no selection needed - card is played directly
      } else {
        // Source is DISCARD or OPPONENT_DISCARD - need two-step selection
        const isOpponentDiscard = source === TrainerSource.OPPONENT_DISCARD;
        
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
    }
    // EVOLVE_POKEMON requires two selections:
    // 1. Evolution card from hand (PLAYER_HAND, source: HAND) - SELECT SOURCE FIRST
    // 2. Pokemon to evolve (BENCH_POKEMON)
    else if (effect.effectType === TrainerEffectType.EVOLVE_POKEMON) {
      const targetPlayer = getTargetPlayerForSelection(
        effect.target,
        currentPlayerIdentifier
      );

      // First selection: Evolution card from hand (source: HAND is required)
      // Always select source first when source property exists
      const source = effect.source || TrainerSource.HAND; // Default to HAND per guide
      if (source === TrainerSource.HAND) {
        selections.push({
          type: TrainerSelectionType.PLAYER_HAND,
          targetPlayer: currentPlayerIdentifier, // Always player's hand for evolution
          cardType: effect.cardType,
          count: 1,
          effectType: effect.effectType,
          source: source,
        });
      }

      // Second selection: Pokemon to evolve
      selections.push({
        type: TrainerSelectionType.BENCH_POKEMON,
        targetPlayer,
        cardType: effect.cardType,
        count: 1,
        effectType: effect.effectType,
        target: effect.target,
      });
    } else {
      // For other effects, use the standard selection logic with source property
      const selectionType = getSelectionTypeForEffect(
        effect.effectType,
        effect.target,
        effect.source
      );

      // Some effects always require a selection even if value is not specified
      // Default to 1 if value is undefined
      const requiresSelection = selectionType !== null;
      const effectValue = effect.value !== undefined ? effect.value : 1;
      
      if (requiresSelection && effectValue > 0) {
        // Determine target player based on source for discard/deck selections
        let targetPlayer = getTargetPlayerForSelection(
          effect.target,
          currentPlayerIdentifier
        );

        // For OPPONENT_DISCARD source, target player should be opponent
        if (effect.source === TrainerSource.OPPONENT_DISCARD) {
          targetPlayer = currentPlayerIdentifier === PlayerIdentifier.PLAYER1
            ? PlayerIdentifier.PLAYER2
            : PlayerIdentifier.PLAYER1;
        }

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

        // Add source property for all selections that use it
        // This helps the UI determine which modal/card pool to show
        if (effect.source) {
          selection.source = effect.source;
        } else {
          // Apply defaults per guide:
          // RETRIEVE_FROM_DISCARD defaults to DISCARD
          // RETRIEVE_ENERGY defaults to DISCARD
          // SEARCH_DECK defaults to DECK
          if (
            effect.effectType === TrainerEffectType.RETRIEVE_FROM_DISCARD ||
            effect.effectType === TrainerEffectType.RETRIEVE_ENERGY
          ) {
            selection.source = TrainerSource.DISCARD;
          } else if (effect.effectType === TrainerEffectType.SEARCH_DECK) {
            selection.source = TrainerSource.DECK;
          }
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
