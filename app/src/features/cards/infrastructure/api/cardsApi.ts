/**
 * OpenTCG Frontend - Cards API Service
 * API functions for card-related operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  SearchFilters,
  SearchCardsResponse,
  CardDetail,
  GetCardsResponse,
} from '../../../../types';

/**
 * Search cards with filters
 */
export const searchCards = async (
  filters: SearchFilters
): Promise<SearchCardsResponse> => {
  const params: Record<string, any> = {};

  if (filters.query) params.query = filters.query;
  if (filters.cardType) params.cardType = filters.cardType;
  if (filters.pokemonType) params.pokemonType = filters.pokemonType;
  if (filters.author) params.author = filters.author;
  if (filters.rarity) params.rarity = filters.rarity;
  if (filters.limit) params.limit = filters.limit;
  if (filters.offset !== undefined) params.offset = filters.offset;

  return apiClient.get<SearchCardsResponse>(API_ENDPOINTS.CARDS.SEARCH, params);
};

/**
 * Get a single card by ID
 */
export const getCardById = async (cardId: string): Promise<CardDetail> => {
  return apiClient.get<CardDetail>(API_ENDPOINTS.CARDS.BY_ID(cardId));
};

/**
 * Get all cards from a specific set
 */
export const getCardsBySet = async (
  author: string,
  setName: string,
  version: string
): Promise<GetCardsResponse> => {
  return apiClient.get<GetCardsResponse>(
    API_ENDPOINTS.CARDS.BY_SET(author, setName, version)
  );
};

/**
 * Cards API object (alternative export pattern)
 */
export const cardsApi = {
  search: searchCards,
  getById: getCardById,
  getBySet: getCardsBySet,
};

