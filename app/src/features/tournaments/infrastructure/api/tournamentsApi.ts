/**
 * OpenTCG Frontend - Tournaments API Service
 * API functions for tournament operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  GetTournamentsResponse,
  GetTournamentResponse,
} from '../../domain/types/tournament.types';
import { TournamentApiMapper, TournamentApiResponse } from '../mappers/TournamentApiMapper';

/**
 * Get all tournaments
 */
interface TournamentApiListResponse {
  tournaments: TournamentApiResponse[];
  total?: number;
}

export const getTournaments = async (): Promise<GetTournamentsResponse> => {
  const response = await apiClient.get<TournamentApiListResponse>(API_ENDPOINTS.TOURNAMENTS.BASE);
  
  // Map API response to domain type
  if (response.tournaments && Array.isArray(response.tournaments)) {
    return {
      tournaments: TournamentApiMapper.toDomainList(response.tournaments),
      total: response.total || response.tournaments.length,
    };
  }
  
  return { tournaments: [], total: 0 };
};

/**
 * Get tournament by ID
 */
export const getTournamentById = async (id: string): Promise<GetTournamentResponse> => {
  const response = await apiClient.get<TournamentApiResponse>(API_ENDPOINTS.TOURNAMENTS.BY_ID(id));
  return TournamentApiMapper.toDomain(response);
};

/**
 * Tournaments API object (alternative export pattern)
 */
export const tournamentsApi = {
  getTournaments,
  getTournamentById,
};

