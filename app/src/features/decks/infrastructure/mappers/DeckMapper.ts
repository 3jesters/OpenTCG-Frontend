/**
 * OpenTCG Frontend - Deck Mapper
 * Maps API DTOs to domain Deck entities
 */

import { Deck as DeckEntity } from '../../domain/entities/Deck';
import { Deck, GetDecksResponse } from '../../domain/types/deck.types';

/**
 * Deck mapper class
 * 
 * Note: The API response for GET /api/v1/decks/:id includes full card details
 * in the `card` property of each deck card entry. This mapper preserves all
 * card information including images, attacks, abilities, etc.
 */
export class DeckMapper {
  /**
   * Maps API DTO to domain Deck entity
   * 
   * The API response includes full card details in deckCard.card property:
   * {
   *   cards: [
   *     {
   *       cardId: "...",
   *       quantity: 4,
   *       card: {
   *         cardId: "...",
   *         name: "...",
   *         imageUrl: "...",
   *         attacks: [...],
   *         // ... all card properties
   *       }
   *     }
   *   ]
   * }
   */
  static toDomain(dto: Deck): DeckEntity {
    // The DeckEntity constructor preserves all properties including card details
    return new DeckEntity(dto);
  }

  /**
   * Maps array of API DTOs to domain Deck entities
   */
  static toDomainList(dtos: Deck[]): DeckEntity[] {
    return dtos.map((dto) => this.toDomain(dto));
  }

  /**
   * Maps API list response to domain format
   */
  static toDomainListResponse(response: GetDecksResponse): { decks: DeckEntity[]; count: number } {
    return {
      decks: this.toDomainList(response.decks),
      count: response.count,
    };
  }
}

