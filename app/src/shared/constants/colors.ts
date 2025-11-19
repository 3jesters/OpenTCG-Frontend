/**
 * OpenTCG Frontend - Color Constants
 * Type and rarity color mappings
 */

import { PokemonType, Rarity } from '../../types';

/**
 * Pokemon type color mapping
 */
export const TYPE_COLORS: Record<PokemonType, string> = {
  [PokemonType.GRASS]: '#78C850',
  [PokemonType.FIRE]: '#F08030',
  [PokemonType.WATER]: '#6890F0',
  [PokemonType.LIGHTNING]: '#F8D030',
  [PokemonType.PSYCHIC]: '#F85888',
  [PokemonType.FIGHTING]: '#C03028',
  [PokemonType.DARKNESS]: '#705848',
  [PokemonType.METAL]: '#B8B8D0',
  [PokemonType.FAIRY]: '#EE99AC',
  [PokemonType.DRAGON]: '#7038F8',
  [PokemonType.COLORLESS]: '#A8A878',
};

/**
 * Card rarity color mapping
 */
export const RARITY_COLORS: Record<Rarity, string> = {
  [Rarity.COMMON]: '#6B7280',
  [Rarity.UNCOMMON]: '#10B981',
  [Rarity.RARE]: '#3B82F6',
  [Rarity.RARE_HOLO]: '#8B5CF6',
  [Rarity.RARE_ULTRA]: '#EC4899',
  [Rarity.RARE_SECRET]: '#F59E0B',
  [Rarity.PROMO]: '#EF4444',
};

/**
 * Get color for a Pokemon type
 */
export const getTypeColor = (type: PokemonType): string => {
  return TYPE_COLORS[type] || TYPE_COLORS[PokemonType.COLORLESS];
};

/**
 * Get color for a card rarity
 */
export const getRarityColor = (rarity: Rarity): string => {
  return RARITY_COLORS[rarity] || RARITY_COLORS[Rarity.COMMON];
};

