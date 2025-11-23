/**
 * OpenTCG Frontend - Match Mapper
 * Maps API DTOs to domain Match entities
 */

import { Match as MatchEntity } from '../../domain/entities/Match';
import {
  MatchResponse,
  GetMatchesResponse,
} from '../../domain/types/match.types';

/**
 * Match mapper class
 */
export class MatchMapper {
  /**
   * Maps API DTO to domain Match entity
   */
  static toDomain(dto: MatchResponse): MatchEntity {
    return new MatchEntity(dto);
  }

  /**
   * Maps array of API DTOs to domain Match entities
   */
  static toDomainList(dtos: MatchResponse[]): MatchEntity[] {
    return dtos.map((dto) => this.toDomain(dto));
  }

  /**
   * Maps API list response to domain format
   */
  static toDomainListResponse(
    response: GetMatchesResponse
  ): { matches: MatchEntity[]; count: number } {
    return {
      matches: this.toDomainList(response.matches),
      count: response.count,
    };
  }
}

