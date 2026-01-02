/**
 * OpenTCG Frontend - AI Players Hook
 * Custom hook for fetching available AI players with React Query
 */

import {
  useQuery,
  UseQueryResult,
  UseQueryOptions,
} from '@tanstack/react-query';
import { getAiPlayers } from '../../infrastructure/api';
import { AiPlayerResponseDto } from '../../domain/types/match.types';

/**
 * Hook to get available AI players
 */
export const useAiPlayers = (
  options?: Omit<
    UseQueryOptions<AiPlayerResponseDto[], Error>,
    'queryKey' | 'queryFn'
  >
): UseQueryResult<AiPlayerResponseDto[], Error> => {
  return useQuery({
    queryKey: ['aiPlayers'],
    queryFn: () => getAiPlayers(),
    staleTime: 60 * 1000, // 1 minute (AI players list doesn't change often)
    ...options,
  });
};


