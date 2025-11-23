/**
 * OpenTCG Frontend - Matches API Service
 * API functions for match operations
 */

import { apiClient } from '../../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../../shared/constants';
import {
  GetMatchesResponse,
  GetMatchResponse,
  CreateMatchRequest,
  JoinMatchRequest,
  MatchResponse,
  MatchState,
} from '../../domain/types/match.types';
import { MatchMapper } from '../mappers/MatchMapper';
import { Match } from '../../domain/entities/Match';

/**
 * Get matches for a tournament, optionally filtered by state
 */
export const getMatches = async (
  tournamentId: string,
  state?: MatchState
): Promise<{ matches: Match[]; count: number }> => {
  const params: Record<string, any> = { tournamentId };
  if (state) {
    params.state = state;
  }

  try {
    const response = await apiClient.get<GetMatchesResponse | MatchResponse[]>(
      API_ENDPOINTS.MATCHES.BASE,
      params
    );

    // Handle both array response and object response
    if (Array.isArray(response)) {
      return {
        matches: MatchMapper.toDomainList(response as MatchResponse[]),
        count: response.length,
      };
    }

    // If response has matches property, use it
    const matchesResponse = response as GetMatchesResponse;
    if (matchesResponse.matches && Array.isArray(matchesResponse.matches)) {
      return MatchMapper.toDomainListResponse(matchesResponse);
    }

    // Fallback: unexpected response format, return empty
    console.warn('Unexpected matches API response format:', response);
    return { matches: [], count: 0 };
  } catch (error: any) {
    // If endpoint doesn't exist yet, return empty list gracefully
    if (error.statusCode === 404 || error.statusCode === 0) {
      return { matches: [], count: 0 };
    }
    throw error;
  }
};

/**
 * Get match by ID
 */
export const getMatchById = async (id: string): Promise<Match> => {
  const response = await apiClient.get<GetMatchResponse>(
    API_ENDPOINTS.MATCHES.BY_ID(id)
  );
  return MatchMapper.toDomain(response);
};

/**
 * Create a new match
 */
export const createMatch = async (
  data: CreateMatchRequest
): Promise<Match> => {
  const response = await apiClient.post<MatchResponse>(
    API_ENDPOINTS.MATCHES.BASE,
    data
  );
  return MatchMapper.toDomain(response);
};

/**
 * Join an existing match
 */
export const joinMatch = async (
  matchId: string,
  data: JoinMatchRequest
): Promise<Match> => {
  const response = await apiClient.post<MatchResponse>(
    API_ENDPOINTS.MATCHES.JOIN(matchId),
    data
  );
  return MatchMapper.toDomain(response);
};

/**
 * Get match state from a player's perspective
 */
export const getMatchState = async (
  matchId: string,
  playerId: string
): Promise<any> => {
  const response = await apiClient.get<any>(
    API_ENDPOINTS.MATCHES.STATE(matchId),
    { playerId }
  );
  return response;
};

/**
 * Execute a player action during match
 */
export const executeAction = async (
  matchId: string,
  playerId: string,
  actionType: string,
  actionData: Record<string, unknown>
): Promise<any> => {
  const response = await apiClient.post<any>(
    API_ENDPOINTS.MATCHES.ACTIONS(matchId),
    {
      playerId,
      actionType,
      actionData,
    }
  );
  return response;
};

/**
 * Matches API object (alternative export pattern)
 */
export const matchesApi = {
  getMatches,
  getMatchById,
  createMatch,
  joinMatch,
  getMatchState,
  executeAction,
};

