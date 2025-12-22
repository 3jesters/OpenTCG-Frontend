/**
 * OpenTCG Frontend - Selection Utilities
 * Utilities for determining card selection modes and valid targets
 */

import { CardSummary } from '../../../../../types';
import { CardType } from '../../../../../types/enums';
import {
  PlayerActionType,
  PlayerState,
  PokemonInPlay,
  PokemonPosition,
} from '../../domain/types/match.types';

/**
 * Get card type from CardSummary
 */
export function getCardType(card: CardSummary): CardType {
  return card.cardType;
}

/**
 * Determine what action mode a card enables based on card type and available actions
 */
export function getSelectionMode(
  card: CardSummary,
  availableActions: string[]
): PlayerActionType | null {
  const cardType = getCardType(card);

  switch (cardType) {
    case CardType.POKEMON:
      // Check if it's an evolution card
      if (card.evolvesFrom && availableActions.includes(PlayerActionType.EVOLVE_POKEMON)) {
        return PlayerActionType.EVOLVE_POKEMON;
      }
      // Regular Pokemon card
      if (availableActions.includes(PlayerActionType.PLAY_POKEMON)) {
        return PlayerActionType.PLAY_POKEMON;
      }
      if (availableActions.includes(PlayerActionType.SET_ACTIVE_POKEMON)) {
        return PlayerActionType.SET_ACTIVE_POKEMON;
      }
      break;

    case CardType.ENERGY:
      if (availableActions.includes(PlayerActionType.ATTACH_ENERGY)) {
        return PlayerActionType.ATTACH_ENERGY;
      }
      break;

    case CardType.TRAINER:
      if (availableActions.includes(PlayerActionType.PLAY_TRAINER)) {
        return PlayerActionType.PLAY_TRAINER;
      }
      break;
  }

  return null;
}

/**
 * Get Pokemon that can be evolved by the selected evolution card
 */
export function getEvolvablePokemon(
  card: CardSummary,
  playerState: PlayerState
): PokemonInPlay[] {
  if (!card.evolvesFrom) {
    return [];
  }

  const evolvable: PokemonInPlay[] = [];

  // Check active Pokemon
  if (
    playerState.activePokemon &&
    playerState.activePokemon.cardId === card.evolvesFrom
  ) {
    evolvable.push(playerState.activePokemon);
  }

  // Check bench Pokemon
  if (playerState.bench) {
    playerState.bench.forEach((pokemon) => {
      if (pokemon.cardId === card.evolvesFrom) {
        evolvable.push(pokemon);
      }
    });
  }

  return evolvable;
}

/**
 * Check if bench has space for a new Pokemon
 */
export function canPlayToBench(playerState: PlayerState): boolean {
  const benchCount = playerState.bench?.length || 0;
  return benchCount < 5;
}

/**
 * Get available bench position targets (empty positions)
 */
export function getBenchPositionTargets(playerState: PlayerState): string[] {
  const targets: string[] = [];
  const benchCount = playerState.bench?.length || 0;

  // Generate targets for empty bench positions
  for (let i = benchCount; i < 5; i++) {
    targets.push(`BENCH_${i}` as PokemonPosition);
  }

  return targets;
}

/**
 * Get highlightable target instance keys based on selection mode
 */
export function getHighlightableTargets(
  card: CardSummary,
  mode: PlayerActionType,
  playerState: PlayerState
): string[] {
  const targets: string[] = [];

  switch (mode) {
    case PlayerActionType.PLAY_POKEMON:
      // Only highlight bench positions for basic Pokemon (non-basic Pokemon can only evolve, not be played to bench)
      // A Pokemon is basic if it doesn't have evolvesFrom
      if (!card.evolvesFrom && canPlayToBench(playerState)) {
        const benchTargets = getBenchPositionTargets(playerState);
        targets.push(...benchTargets);
      }
      break;

    case PlayerActionType.EVOLVE_POKEMON:
      // Highlight Pokemon that can be evolved
      const evolvable = getEvolvablePokemon(card, playerState);
      evolvable.forEach((pokemon) => {
        if (pokemon.position === PokemonPosition.ACTIVE) {
          targets.push(`active-${pokemon.cardId}`);
        } else {
          targets.push(`bench-${pokemon.instanceId}-${pokemon.cardId}`);
        }
      });
      break;

    case PlayerActionType.ATTACH_ENERGY:
      // Highlight all Pokemon (active + bench)
      if (playerState.activePokemon) {
        targets.push(`active-${playerState.activePokemon.cardId}`);
      }
      if (playerState.bench) {
        playerState.bench.forEach((pokemon) => {
          targets.push(`bench-${pokemon.instanceId}-${pokemon.cardId}`);
        });
      }
      break;

    case PlayerActionType.RETREAT:
      // Highlight all bench Pokemon
      if (playerState.bench && playerState.bench.length > 0) {
        playerState.bench.forEach((pokemon) => {
          targets.push(`bench-${pokemon.instanceId}-${pokemon.cardId}`);
        });
      }
      break;

    case PlayerActionType.SET_ACTIVE_POKEMON:
      // Highlight the active Pokemon position
      // If there's already an active Pokemon, highlight it; otherwise use placeholder key
      if (playerState.activePokemon) {
        targets.push(`active-${playerState.activePokemon.cardId}`);
      } else {
        // Use special key for empty active position placeholder
        targets.push('ACTIVE_POSITION');
      }
      break;

    case PlayerActionType.PLAY_TRAINER:
      // Trainer cards use modal-based target selection (targetPlayer + Pokemon position)
      // No board highlighting needed as selection happens in ActionPanel modals
      // Return empty array - targets are selected via modal UI
      break;

    default:
      // No targets for other actions
      break;
  }

  return targets;
}

