/**
 * OpenTCG Frontend - Gameplay Actions Hook
 * Custom hook for executing gameplay actions during a match
 * Follows the Client Gameplay Actions Guide
 */

import { useCallback } from 'react';
import { useMatchActions } from './useMatchActions';
import {
  buildDrawCardAction,
  buildAttachEnergyAction,
  buildEvolvePokemonAction,
  buildEndTurnAction,
  validateGameplayAction,
} from '../utils/gameplayActions';
import { PlayerActionType, PokemonPosition, MatchStateResponse } from '../../domain/types/match.types';

interface UseGameplayActionsOptions {
  onSuccess?: (data: MatchStateResponse) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook for executing gameplay actions during a match
 * Provides type-safe methods for common gameplay actions
 */
export const useGameplayActions = (
  matchId: string,
  playerId: string,
  options?: UseGameplayActionsOptions
) => {
  const { execute, isExecuting, error } = useMatchActions(options);

  /**
   * Draw one card from the top of your deck
   * Use during PLAYER_TURN state when phase is DRAW
   */
  const drawCard = useCallback(async () => {
    const actionData = buildDrawCardAction();
    const validation = validateGameplayAction(PlayerActionType.DRAW_CARD, actionData);
    if (!validation.valid) {
      throw new Error(validation.error || 'Invalid DRAW_CARD action');
    }
    return execute(matchId, playerId, PlayerActionType.DRAW_CARD, actionData);
  }, [matchId, playerId, execute]);

  /**
   * Attach an energy card from your hand to a Pokemon
   * Use during PLAYER_TURN state when phase is SETUP
   * @param energyCardId - The card ID of the energy card from hand
   * @param target - Target position: 'ACTIVE' or 'BENCH_0' through 'BENCH_4'
   */
  const attachEnergy = useCallback(
    async (
      energyCardId: string,
      target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4'
    ) => {
      const actionData = buildAttachEnergyAction(energyCardId, target);
      const validation = validateGameplayAction(PlayerActionType.ATTACH_ENERGY, actionData);
      if (!validation.valid) {
        throw new Error(validation.error || 'Invalid ATTACH_ENERGY action');
      }
      return execute(matchId, playerId, PlayerActionType.ATTACH_ENERGY, actionData);
    },
    [matchId, playerId, execute]
  );

  /**
   * Evolve a Pokemon on your bench or active position using an evolution card
   * Use during PLAYER_TURN state when phase is SETUP
   * @param evolutionCardId - The card ID of the evolution card from hand
   * @param target - Target position: 'ACTIVE' or 'BENCH_0' through 'BENCH_4'
   */
  const evolvePokemon = useCallback(
    async (
      evolutionCardId: string,
      target: PokemonPosition | 'ACTIVE' | 'BENCH_0' | 'BENCH_1' | 'BENCH_2' | 'BENCH_3' | 'BENCH_4'
    ) => {
      const actionData = buildEvolvePokemonAction(evolutionCardId, target);
      const validation = validateGameplayAction(PlayerActionType.EVOLVE_POKEMON, actionData);
      if (!validation.valid) {
        throw new Error(validation.error || 'Invalid EVOLVE_POKEMON action');
      }
      return execute(matchId, playerId, PlayerActionType.EVOLVE_POKEMON, actionData);
    },
    [matchId, playerId, execute]
  );

  /**
   * End your current turn and pass control to your opponent
   * Can be used in any phase (DRAW, SETUP, ATTACK, END)
   */
  const endTurn = useCallback(async () => {
    const actionData = buildEndTurnAction();
    const validation = validateGameplayAction(PlayerActionType.END_TURN, actionData);
    if (!validation.valid) {
      throw new Error(validation.error || 'Invalid END_TURN action');
    }
    return execute(matchId, playerId, PlayerActionType.END_TURN, actionData);
  }, [matchId, playerId, execute]);

  return {
    drawCard,
    attachEnergy,
    evolvePokemon,
    endTurn,
    isExecuting,
    error,
  };
};

