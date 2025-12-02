/**
 * OpenTCG Frontend - Match Actions Hook
 * Custom hook for executing player actions during a match
 */

import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { executeAction } from '../../infrastructure/api';
import {
  MatchStateResponse,
  PlayerActionType,
} from '../../domain/types/match.types';
import { ActionData } from '../../../../../shared/types/common.types';

interface ExecuteActionParams {
  matchId: string;
  playerId: string;
  actionType: PlayerActionType | string;
  actionData: ActionData;
}

interface UseMatchActionsOptions {
  onSuccess?: (data: MatchStateResponse) => void;
  onError?: (error: Error) => void;
}

/**
 * Hook to execute player actions during a match
 */
export const useMatchActions = (options?: UseMatchActionsOptions) => {
  const { onSuccess, onError } = options || {};
  const queryClient = useQueryClient();
  const [isExecuting, setIsExecuting] = useState(false);

  const mutation = useMutation<MatchStateResponse, Error, ExecuteActionParams>({
    mutationFn: async ({ matchId, playerId, actionType, actionData }) => {
      setIsExecuting(true);
      try {
        return await executeAction(matchId, playerId, actionType, actionData);
      } finally {
        setIsExecuting(false);
      }
    },
    onSuccess: (data, variables) => {
      // Invalidate and refetch match state
      queryClient.invalidateQueries({
        queryKey: ['matchState', variables.matchId, variables.playerId],
      });

      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }
    },
    retry: 1, // Retry once on failure
    retryDelay: 1000,
  });

  const execute = useCallback(
    async (
      matchId: string,
      playerId: string,
      actionType: PlayerActionType | string,
      actionData: ActionData = {}
    ) => {
      return mutation.mutateAsync({
        matchId,
        playerId,
        actionType,
        actionData,
      });
    },
    [mutation]
  );

  return {
    execute,
    isExecuting: isExecuting || mutation.isPending,
    error: mutation.error,
    isError: mutation.isError,
    isSuccess: mutation.isSuccess,
    reset: mutation.reset,
  };
};

