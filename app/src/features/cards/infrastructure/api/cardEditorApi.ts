/**
 * OpenTCG Frontend - Card Editor API Service
 * API functions for card editor operations
 */

import { apiClient } from '../../../../shared/api/apiClient';
import { API_ENDPOINTS } from '../../../../shared/constants';
import {
  CreateCardRequest,
  CardEditorResponse,
  CardStrengthResponse,
} from '../../domain/types/cardEditor.types';

/**
 * Create a new card using the card editor API
 */
export const createCard = async (
  cardData: CreateCardRequest
): Promise<CardEditorResponse> => {
  return apiClient.post<CardEditorResponse>(
    API_ENDPOINTS.CARDS.EDITOR.CREATE,
    cardData
  );
};

/**
 * Get card strength calculation
 */
export const getCardStrength = async (cardId: string): Promise<CardStrengthResponse> => {
  return apiClient.get<CardStrengthResponse>(API_ENDPOINTS.CARDS.STRENGTH(cardId));
};

/**
 * Card Editor API object
 */
export const cardEditorApi = {
  create: createCard,
  getStrength: getCardStrength,
};

