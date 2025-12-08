/**
 * OpenTCG Frontend - Match Context
 * Provides match-related constants and state that don't change during a match session
 */

import React, { createContext, useContext, useMemo } from 'react';
import { PlayerIdentifier } from '../../domain/types/match.types';
import { getPlayerIdentifier } from '../utils/playerUtils';

interface MatchContextValue {
  matchId: string | null;
  playerId: string | null;
  currentPlayerIdentifier: PlayerIdentifier | null;
}

const MatchContext = createContext<MatchContextValue | null>(null);

interface MatchProviderProps {
  matchId: string | null;
  playerId: string | null;
  children: React.ReactNode;
}

/**
 * Match Context Provider
 * Provides match constants (matchId, playerId, currentPlayerIdentifier) to all children
 * These values are constant during a match session and don't need to be passed as props
 */
export const MatchProvider: React.FC<MatchProviderProps> = ({
  matchId,
  playerId,
  children,
}) => {
  // Calculate currentPlayerIdentifier from playerId (constant during match)
  const currentPlayerIdentifier = useMemo(() => {
    return getPlayerIdentifier(playerId);
  }, [playerId]);

  const value: MatchContextValue = useMemo(
    () => ({
      matchId,
      playerId,
      currentPlayerIdentifier,
    }),
    [matchId, playerId, currentPlayerIdentifier]
  );

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
};

/**
 * Hook to access match context
 * @throws Error if used outside MatchProvider
 */
export const useMatchContext = (): MatchContextValue => {
  const context = useContext(MatchContext);
  if (!context) {
    throw new Error('useMatchContext must be used within MatchProvider');
  }
  return context;
};
