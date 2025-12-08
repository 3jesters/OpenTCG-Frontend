/**
 * OpenTCG Frontend - Static Game Board Demo
 * Static visualization of game board for demo purposes
 */

import React from 'react';
import { CardSummary } from '../../../../../types';
import { CardType, PokemonType, Rarity } from '../../../../../types/enums';
import { PokemonPosition, StatusEffect, PlayerState, OpponentState } from '../../domain/types/match.types';
import { GameBoard } from '../components/GameBoard';

/**
 * Mock card data for visualization
 */
const mockCards: Map<string, CardSummary> = new Map([
  [
    'pikachu-001',
    {
      cardId: 'pikachu-001',
      instanceId: 'pikachu-001-instance',
      name: 'Pikachu',
      cardNumber: '025',
      setName: 'Base Set',
      cardType: CardType.POKEMON,
      pokemonType: PokemonType.LIGHTNING,
      rarity: Rarity.COMMON,
      hp: 60,
      imageUrl: '/images/pikachu.jpg',
    },
  ],
  [
    'charizard-006',
    {
      cardId: 'charizard-006',
      instanceId: 'charizard-006-instance',
      name: 'Charizard',
      cardNumber: '006',
      setName: 'Base Set',
      cardType: CardType.POKEMON,
      pokemonType: PokemonType.FIRE,
      rarity: Rarity.RARE_HOLO,
      hp: 120,
      imageUrl: '/images/charizard.jpg',
    },
  ],
  [
    'venusaur-015',
    {
      cardId: 'venusaur-015',
      instanceId: 'venusaur-015-instance',
      name: 'Venusaur',
      cardNumber: '015',
      setName: 'Base Set',
      cardType: CardType.POKEMON,
      pokemonType: PokemonType.GRASS,
      rarity: Rarity.RARE_HOLO,
      hp: 100,
      imageUrl: '/images/venusaur.jpg',
    },
  ],
  [
    'blastoise-009',
    {
      cardId: 'blastoise-009',
      instanceId: 'blastoise-009-instance',
      name: 'Blastoise',
      cardNumber: '009',
      setName: 'Base Set',
      cardType: CardType.POKEMON,
      pokemonType: PokemonType.WATER,
      rarity: Rarity.RARE_HOLO,
      hp: 100,
      imageUrl: '/images/blastoise.jpg',
    },
  ],
]);

/**
 * Mock player state
 */
const mockPlayerState: PlayerState = {
  hand: ['pikachu-001', 'charizard-006'],
  handCount: 2,
  deckCount: 45,
  discardCount: 0,
  discardPile: [],
  activePokemon: {
    instanceId: 'active-pikachu',
    cardId: 'pikachu-001',
    position: PokemonPosition.ACTIVE,
    currentHp: 45,
    maxHp: 60,
    attachedEnergy: ['energy-lightning'],
    statusEffect: StatusEffect.NONE,
    damageCounters: 1,
  },
  bench: [
    {
      instanceId: 'bench-charizard',
      cardId: 'charizard-006',
      position: PokemonPosition.BENCH_0,
      currentHp: 120,
      maxHp: 120,
      attachedEnergy: [],
      statusEffect: StatusEffect.NONE,
      damageCounters: 0,
    },
  ],
  prizeCardsRemaining: 6,
  attachedEnergy: ['energy-lightning'],
};

/**
 * Mock opponent state
 */
const mockOpponentState: OpponentState = {
  handCount: 5,
  deckCount: 43,
  discardCount: 2,
  discardPile: ['lightning-energy-001', 'psychic-energy-002'],
  activePokemon: {
    instanceId: 'opponent-active-venusaur',
    cardId: 'venusaur-015',
    position: PokemonPosition.ACTIVE,
    currentHp: 80,
    maxHp: 100,
    attachedEnergy: [],
    statusEffect: StatusEffect.POISONED,
    damageCounters: 2,
  },
  bench: [
    {
      instanceId: 'opponent-bench-blastoise',
      cardId: 'blastoise-009',
      position: PokemonPosition.BENCH_0,
      currentHp: 100,
      maxHp: 100,
      attachedEnergy: [],
      statusEffect: StatusEffect.NONE,
      damageCounters: 0,
    },
  ],
  benchCount: 1,
  prizeCardsRemaining: 6,
  attachedEnergy: [],
};

/**
 * Static Game Board Demo Component
 * Displays a static game board for visualization/demo purposes
 */
export const StaticGameBoardDemo: React.FC = () => {
  return (
    <div className="h-screen w-full">
      <GameBoard
        playerState={mockPlayerState}
        opponentState={mockOpponentState}
        playerCards={mockCards}
        opponentCards={mockCards}
      />
    </div>
  );
};

export default StaticGameBoardDemo;

