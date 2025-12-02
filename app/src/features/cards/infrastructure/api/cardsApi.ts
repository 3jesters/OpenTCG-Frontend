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
import { CardSearchQueryParams } from '../../../../shared/types/common.types';

/**
 * Search cards with filters
 */
export const searchCards = async (
  filters: SearchFilters
): Promise<SearchCardsResponse> => {
  const params: CardSearchQueryParams = {};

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
 * Get all cards from a specific set (loaded in memory)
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
 * Preview cards from a specific set (without loading into memory)
 */
export const previewCardsBySet = async (
  author: string,
  setName: string,
  version: string
): Promise<GetCardsResponse> => {
  return apiClient.get<GetCardsResponse>(
    API_ENDPOINTS.CARDS.PREVIEW_SET(author, setName, version)
  );
};

/**
 * Get all loaded cards (across all sets)
 * Uses the search endpoint with a high limit to fetch all cards
 */
export const getAllLoadedCards = async (limit: number = 500): Promise<SearchCardsResponse> => {
  return apiClient.get<SearchCardsResponse>(API_ENDPOINTS.CARDS.SEARCH, {
    limit,
    offset: 0,
  });
};

/**
 * Preview card details from a specific set (without loading into memory)
 */
export const previewCardDetails = async (
  author: string,
  setName: string,
  version: string,
  cardNumber: string
): Promise<CardDetail> => {
  return apiClient.get<CardDetail>(
    API_ENDPOINTS.CARDS.PREVIEW_CARD(author, setName, version, cardNumber)
  );
};

/**
 * Cards API object (alternative export pattern)
 */
export const cardsApi = {
  search: searchCards,
  getById: getCardById,
  getBySet: getCardsBySet,
  previewBySet: previewCardsBySet,
  previewCard: previewCardDetails,
  getAllLoaded: getAllLoadedCards,
};

