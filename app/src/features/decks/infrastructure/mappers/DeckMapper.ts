/**
 * OpenTCG Frontend - Deck Mapper
 * Maps API DTOs to domain Deck entities
 */

import { Deck as DeckEntity } from '../../domain/entities/Deck';
import { Deck, GetDecksResponse } from '../../domain/types/deck.types';

/**
 * Deck mapper class
 */
export class DeckMapper {
  /**
   * Maps API DTO to domain Deck entity
   */
  static toDomain(dto: Deck): DeckEntity {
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

