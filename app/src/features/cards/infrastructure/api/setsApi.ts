/**
 * OpenTCG Frontend - Sets API Service
 * API functions for card set operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  GetSetsResponse,
  LoadCardsRequest,
  LoadCardsResponse,
} from '../../../../types';
import { SetFilterQueryParams } from '../../../../shared/types/common.types';

/**
 * Get all sets with optional filters
 * Endpoint: GET /api/v1/cards/sets
 * Query parameters:
 *   - author (string, optional) - Filter by author (case-insensitive)
 *   - official (boolean, optional) - Filter by official status
 */
export const getSets = async (filters?: SetFilterQueryParams): Promise<GetSetsResponse> => {
  const params: SetFilterQueryParams = {};

  if (filters?.author) params.author = filters.author;
  if (filters?.official !== undefined) params.official = filters.official;

  return apiClient.get<GetSetsResponse>(API_ENDPOINTS.SETS.LIST, params);
};

/**
 * Get all available sets (backward compatibility endpoint)
 * Endpoint: GET /api/v1/cards/sets/available
 * Query parameters:
 *   - author (string, optional) - Filter by author (case-insensitive)
 *   - official (boolean, optional) - Filter by official status
 */
export const getAvailableSets = async (filters?: SetFilterQueryParams): Promise<GetSetsResponse> => {
  const params: SetFilterQueryParams = {};

  if (filters?.author) params.author = filters.author;
  if (filters?.official !== undefined) params.official = filters.official;

  return apiClient.get<GetSetsResponse>(API_ENDPOINTS.SETS.AVAILABLE, params);
};

/**
 * Load card sets into memory
 */
export const loadSets = async (request: LoadCardsRequest): Promise<LoadCardsResponse> => {
  return apiClient.post<LoadCardsResponse>(API_ENDPOINTS.CARDS.LOAD, request);
};

/**
 * Sets API object (alternative export pattern)
 */
export const setsApi = {
  getSets,
  getAvailableSets,
  loadSets,
};

