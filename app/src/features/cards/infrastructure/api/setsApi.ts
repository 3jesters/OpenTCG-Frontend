/**
 * OpenTCG Frontend - Sets API Service
 * API functions for card set operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  GetSetsResponse,
} from '../../../../types';

/**
 * Get all loaded sets (in memory/cache) with optional filters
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
 * Get all available sets from file system (not necessarily loaded)
 */
export const getAvailableSets = async (filters?: {
  author?: string;
  official?: boolean;
}): Promise<GetSetsResponse> => {
  const params: Record<string, any> = {};

  if (filters?.author) params.author = filters.author;
  if (filters?.official !== undefined) params.official = filters.official;

  return apiClient.get<GetSetsResponse>(API_ENDPOINTS.SETS.AVAILABLE, params);
};

/**
 * Sets API object (alternative export pattern)
 */
export const setsApi = {
  getSets,
  getAvailableSets,
};

