/**
 * OpenTCG Frontend - Tournament Domain Types
 * TypeScript types and interfaces for tournament domain
 */

/**
 * Tournament status enum
 */
export enum TournamentStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

/**
 * Restricted card with copy limits
 */
export interface RestrictedCard {
  cardName: string;
  maxCopies: number;
}

/**
 * Deck construction rules
 */
export interface DeckRules {
  deckSize: {
    min?: number;
    max?: number;
    exact?: number;
  };
  maxCopiesPerCard: number;
  minBasicPokemon?: number;
  restrictedCards: RestrictedCard[];
}

/**
 * Set-specific banned cards
 */
export interface SetBannedCards {
  setName: string;
  bannedCards: string[];
}

/**
 * Tournament entity interface
 */
export interface Tournament {
  id: string;
  name: string;
  status: TournamentStatus;
  format?: string;
  regulationMark?: string;
  startDate?: string;
  endDate?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  deckRules: DeckRules;
  bannedSets: string[];
  setBannedCards: SetBannedCards[];
  author: string;
  version: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Tournament list response from API
 */
export interface GetTournamentsResponse {
  tournaments: Tournament[];
  total: number;
}

/**
 * Tournament detail response from API
 * Note: API returns tournament directly, not wrapped in an object
 */
export type GetTournamentResponse = Tournament;

