/**
 * OpenTCG Frontend - Tournament API Mapper
 * Maps API response to domain Tournament type
 */

import { Tournament, TournamentStatus } from '../../domain/types/tournament.types';

/**
 * API Response structure (from backend)
 */
export interface TournamentApiResponse {
  id: string;
  name: string;
  status: string;
  format?: string;
  regulationMarks?: string[];
  startDate?: string;
  endDate?: string;
  maxParticipants?: number;
  currentParticipants?: number;
  deckRules: {
    minDeckSize?: number;
    maxDeckSize?: number;
    exactDeckSize?: boolean;
    maxCopiesPerCard: number;
    minBasicPokemon?: number;
    restrictedCards: Array<{ cardName: string; maxCopies: number }>;
  };
  bannedSets: string[];
  setBannedCards: Record<string, string[]> | Array<{ setName: string; bannedCards: string[] }>;
  author: string;
  version: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
  official?: boolean;
}

/**
 * Maps API response to domain Tournament type
 */
export class TournamentApiMapper {
  static toDomain(apiResponse: TournamentApiResponse): Tournament {
    // Handle setBannedCards - convert from object to array if needed
    let setBannedCards: Array<{ setName: string; bannedCards: string[] }> = [];
    
    if (Array.isArray(apiResponse.setBannedCards)) {
      setBannedCards = apiResponse.setBannedCards;
    } else if (typeof apiResponse.setBannedCards === 'object') {
      setBannedCards = Object.entries(apiResponse.setBannedCards).map(([setName, bannedCards]) => ({
        setName,
        bannedCards,
      }));
    }

    // Map deck rules structure
    const deckSize: { min?: number; max?: number; exact?: number } = {};
    
    if (apiResponse.deckRules.exactDeckSize && apiResponse.deckRules.minDeckSize) {
      deckSize.exact = apiResponse.deckRules.minDeckSize;
    } else {
      deckSize.min = apiResponse.deckRules.minDeckSize;
      deckSize.max = apiResponse.deckRules.maxDeckSize;
    }

    return {
      id: apiResponse.id,
      name: apiResponse.name,
      status: apiResponse.status as TournamentStatus, // Will be validated by TournamentStatus enum
      format: apiResponse.format,
      regulationMark: apiResponse.regulationMarks?.[0], // Take first regulation mark
      startDate: apiResponse.startDate,
      endDate: apiResponse.endDate,
      maxParticipants: apiResponse.maxParticipants,
      currentParticipants: apiResponse.currentParticipants,
      deckRules: {
        deckSize,
        maxCopiesPerCard: apiResponse.deckRules.maxCopiesPerCard,
        minBasicPokemon: apiResponse.deckRules.minBasicPokemon,
        restrictedCards: apiResponse.deckRules.restrictedCards || [],
      },
      bannedSets: apiResponse.bannedSets || [],
      setBannedCards,
      author: apiResponse.author,
      version: apiResponse.version,
      createdAt: apiResponse.createdAt,
      updatedAt: apiResponse.updatedAt,
    };
  }

  static toDomainList(apiResponses: TournamentApiResponse[]): Tournament[] {
    return apiResponses.map(response => this.toDomain(response));
  }
}

