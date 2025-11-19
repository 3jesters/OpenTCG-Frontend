/**
 * OpenTCG Frontend - Icon Constants
 * Type and rarity icon mappings
 */

import { PokemonType, Rarity } from '../../types';

/**
 * Pokemon type icon emoji mapping
 */
export const TYPE_ICONS: Record<PokemonType, string> = {
  [PokemonType.GRASS]: '🌿',
  [PokemonType.FIRE]: '🔥',
  [PokemonType.WATER]: '💧',
  [PokemonType.LIGHTNING]: '⚡',
  [PokemonType.PSYCHIC]: '🔮',
  [PokemonType.FIGHTING]: '👊',
  [PokemonType.DARKNESS]: '🌙',
  [PokemonType.METAL]: '⚙️',
  [PokemonType.FAIRY]: '✨',
  [PokemonType.DRAGON]: '🐉',
  [PokemonType.COLORLESS]: '⭐',
};

/**
 * Rarity star symbols
 */
export const RARITY_STARS: Record<Rarity, string> = {
  [Rarity.COMMON]: '',
  [Rarity.UNCOMMON]: '★',
  [Rarity.RARE]: '★★',
  [Rarity.RARE_HOLO]: '★★★',
  [Rarity.RARE_ULTRA]: '★★★★',
  [Rarity.RARE_SECRET]: '★★★★★',
  [Rarity.PROMO]: '🎁',
};

/**
 * Get icon for a Pokemon type
 */
export const getTypeIcon = (type: PokemonType): string => {
  return TYPE_ICONS[type] || TYPE_ICONS[PokemonType.COLORLESS];
};

/**
 * Get stars for a card rarity
 */
export const getRarityStars = (rarity: Rarity): string => {
  return RARITY_STARS[rarity] || '';
};

