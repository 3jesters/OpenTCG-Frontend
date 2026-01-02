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
  StartMatchRequest,
  MatchResponse,
  MatchState,
  MatchStateResponse,
  AiPlayerResponseDto,
} from '../../domain/types/match.types';
import { MatchMapper } from '../mappers/MatchMapper';
import { Match } from '../../domain/entities/Match';
import { MatchQueryParams, ActionData, ErrorWithMessage } from '../../../../../shared/types/common.types';

/**
 * Get matches for a tournament, optionally filtered by state and username
 */
export const getMatches = async (
  tournamentId: string,
  state?: MatchState,
  username?: string
): Promise<{ matches: Match[]; count: number }> => {
  const params: MatchQueryParams = { tournamentId };
  if (state) {
    params.state = state;
  }
  if (username) {
    params.username = username;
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
    if (process.env.NODE_ENV === 'development') {
      // eslint-disable-next-line no-console
      console.warn('Unexpected matches API response format:', response);
    }
    return { matches: [], count: 0 };
  } catch (error: unknown) {
    // If endpoint doesn't exist yet, return empty list gracefully
    const apiError = error as ErrorWithMessage;
    if (apiError.statusCode === 404 || apiError.statusCode === 0) {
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
 * POST request with playerId in body (updated to match server-side API)
 */
export const getMatchState = async (
  matchId: string,
  playerId: string
): Promise<MatchStateResponse> => {
  const response = await apiClient.post<MatchStateResponse>(
    API_ENDPOINTS.MATCHES.STATE(matchId),
    { playerId }
  );
  return response;
};

/**
 * Start a match after coin flip determines first player
 */
export const startMatch = async (
  matchId: string,
  data: StartMatchRequest
): Promise<Match> => {
  const response = await apiClient.post<MatchResponse>(
    API_ENDPOINTS.MATCHES.START(matchId),
    data
  );
  return MatchMapper.toDomain(response);
};

/**
 * Execute a player action during match
 */
export const executeAction = async (
  matchId: string,
  playerId: string,
  actionType: string,
  actionData: ActionData
): Promise<MatchStateResponse> => {
  const response = await apiClient.post<MatchStateResponse>(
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
 * Cancel a match (only allowed when match is in WAITING_FOR_PLAYERS state)
 */
export const cancelMatch = async (
  matchId: string,
  playerId: string
): Promise<void> => {
  await apiClient.delete<void>(
    API_ENDPOINTS.MATCHES.CANCEL(matchId),
    { playerId }
  );
};

/**
 * Get available AI players
 */
export const getAiPlayers = async (): Promise<AiPlayerResponseDto[]> => {
  const response = await apiClient.get<AiPlayerResponseDto[]>(
    API_ENDPOINTS.MATCHES.AI_PLAYERS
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
  startMatch,
  getMatchState,
  executeAction,
  cancelMatch,
  getAiPlayers,
};

