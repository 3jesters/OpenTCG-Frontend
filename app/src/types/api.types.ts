/**
 * OpenTCG Frontend - API Types
 */

import { CardType, PokemonType, Rarity } from './enums';
import { CardSummary, CardDetail } from './card.types';
import { CardSet } from './set.types';

/**
 * Search and filter parameters
 */
export interface SearchFilters {
  query?: string;
  cardType?: CardType;
  pokemonType?: PokemonType;
  author?: string;
  rarity?: Rarity;
  limit?: number;
  offset?: number;
}

/**
 * API response for card search
 */
export interface SearchCardsResponse {
  results: CardSummary[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * API response for getting cards from a set
 */
export interface GetCardsResponse {
  set: CardSet;
  cards: CardSummary[];
  count: number;
}

/**
 * API response for getting all sets
 */
export interface GetSetsResponse {
  sets: CardSet[];
  total: number;
}

/**
 * Request to load card sets
 */
export interface LoadCardsRequest {
  sets: Array<{
    author: string;
    setName: string;
    version: string;
  }>;
}

/**
 * Result for a single set load operation
 */
export interface LoadSetResult {
  success: boolean;
  author: string;
  setName: string;
  version: string;
  loaded: number;
  filename: string;
  error?: string;
}

/**
 * Response from loading card sets
 */
export interface LoadCardsResponse {
  success: boolean;
  totalLoaded: number;
  results: LoadSetResult[];
}

/**
 * API error response
 */
export interface ApiError {
  statusCode: number;
  message: string;
  error: string;
}

