/**
 * OpenTCG Frontend - Deck Domain Types
 * TypeScript types and interfaces for deck domain
 */

import { CardDetail } from '../../../../types';

/**
 * Card in a deck with quantity
 */
export interface DeckCard {
  cardId: string;                 // Card identifier
  setName: string;                // Set name
  quantity: number;               // Number of copies (minimum 1)
  card?: CardDetail;              // Optional: Full card details (included in GET /api/v1/decks/:id response)
}

/**
 * Deck entity interface
 */
export interface Deck {
  id: string;                    // UUID
  name: string;                  // Deck name
  createdBy: string;             // Creator identifier
  createdAt: string;              // ISO 8601 date string
  updatedAt: string;              // ISO 8601 date string
  tournamentId?: string;          // Optional tournament ID
  isValid: boolean;               // Validation status
  cards: DeckCard[];              // Array of cards in deck
  totalCards: number;             // Total card count (sum of quantities)
}

/**
 * Validation result for deck validation
 */
export interface ValidationResult {
  isValid: boolean;              // Whether deck passes validation
  errors: string[];              // Array of error messages
  warnings: string[];             // Array of warning messages
}

/**
 * Deck list response from API
 */
export interface GetDecksResponse {
  decks: Deck[];
  count: number;
}

/**
 * Deck detail response from API
 */
export type GetDeckResponse = Deck;

/**
 * Validation response from API
 */
export type GetValidationResponse = ValidationResult;

/**
 * Create deck request
 */
export interface CreateDeckRequest {
  name: string;                   // Required: Deck name
  createdBy: string;              // Required: Creator identifier
  tournamentId?: string;          // Optional: Tournament ID
  cards?: DeckCard[];            // Optional: Initial cards
}

/**
 * Update deck request
 */
export interface UpdateDeckRequest {
  name?: string;                  // Optional: New deck name
  tournamentId?: string;          // Optional: New tournament ID
  cards?: DeckCard[];            // Optional: Complete card list (replaces existing)
}

/**
 * Validate deck request
 */
export interface ValidateDeckRequest {
  tournamentId: string;           // Required: Tournament ID to validate against
}

