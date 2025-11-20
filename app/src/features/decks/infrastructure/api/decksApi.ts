/**
 * OpenTCG Frontend - Decks API Service
 * API functions for deck operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  GetDecksResponse,
  GetDeckResponse,
  GetValidationResponse,
  CreateDeckRequest,
  UpdateDeckRequest,
  ValidateDeckRequest,
  Deck,
  DeckCard,
} from '../../domain/types/deck.types';
import { DeckMapper } from '../mappers/DeckMapper';
import { Deck as DeckEntity } from '../../domain/entities/Deck';

/**
 * Get all decks, optionally filtered by tournament
 */
export const getDecks = async (tournamentId?: string): Promise<{ decks: DeckEntity[]; count: number }> => {
  const params = tournamentId ? { tournamentId } : undefined;
  const response = await apiClient.get<GetDecksResponse>(API_ENDPOINTS.DECKS.BASE, params);
  
  return DeckMapper.toDomainListResponse(response);
};

/**
 * Get deck by ID
 */
export const getDeckById = async (id: string): Promise<DeckEntity> => {
  const response = await apiClient.get<GetDeckResponse>(API_ENDPOINTS.DECKS.BY_ID(id));
  return DeckMapper.toDomain(response);
};

/**
 * Create a new deck
 */
export const createDeck = async (data: CreateDeckRequest): Promise<DeckEntity> => {
  const response = await apiClient.post<Deck>(API_ENDPOINTS.DECKS.BASE, data);
  return DeckMapper.toDomain(response);
};

/**
 * Update an existing deck
 */
export const updateDeck = async (id: string, data: UpdateDeckRequest): Promise<DeckEntity> => {
  const response = await apiClient.put<Deck>(API_ENDPOINTS.DECKS.BY_ID(id), data);
  return DeckMapper.toDomain(response);
};

/**
 * Delete a deck
 */
export const deleteDeck = async (id: string): Promise<void> => {
  await apiClient.delete<void>(API_ENDPOINTS.DECKS.BY_ID(id));
};

/**
 * Validate a deck against tournament rules
 */
export const validateDeck = async (id: string, tournamentId: string): Promise<GetValidationResponse> => {
  const request: ValidateDeckRequest = { tournamentId };
  const response = await apiClient.post<GetValidationResponse>(
    API_ENDPOINTS.DECKS.VALIDATE(id),
    request
  );
  return response;
};

/**
 * Get deck cards (lightweight endpoint returning only cards array)
 */
export const getDeckCards = async (id: string): Promise<DeckCard[]> => {
  const response = await apiClient.get<DeckCard[]>(API_ENDPOINTS.DECKS.CARDS(id));
  return response;
};

/**
 * Decks API object (alternative export pattern)
 */
export const decksApi = {
  getDecks,
  getDeckById,
  createDeck,
  updateDeck,
  deleteDeck,
  validateDeck,
  getDeckCards,
};

