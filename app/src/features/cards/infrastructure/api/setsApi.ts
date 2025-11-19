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

/**
 * Get all available sets (with optional filters)
 */
export const getSets = async (filters?: {
  author?: string;
  official?: boolean;
}): Promise<GetSetsResponse> => {
  const params: Record<string, any> = {};

  if (filters?.author) params.author = filters.author;
  if (filters?.official !== undefined) params.official = filters.official;

  return apiClient.get<GetSetsResponse>(API_ENDPOINTS.SETS.LIST, params);
};

/**
 * Load card sets from JSON files into backend
 */
export const loadSets = async (
  request: LoadCardsRequest
): Promise<LoadCardsResponse> => {
  return apiClient.post<LoadCardsResponse>(API_ENDPOINTS.CARDS.LOAD, request);
};

/**
 * Sets API object (alternative export pattern)
 */
export const setsApi = {
  getSets,
  loadSets,
};

