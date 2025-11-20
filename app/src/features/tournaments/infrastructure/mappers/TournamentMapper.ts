/**
 * OpenTCG Frontend - Tournament Mapper
 * Maps API DTOs to domain Tournament entities
 */

import { Tournament as TournamentEntity } from '../../domain/entities/Tournament';
import { Tournament } from '../../domain/types/tournament.types';

/**
 * Tournament mapper class
 */
export class TournamentMapper {
  /**
   * Maps API DTO to domain Tournament entity
   */
  static toDomain(dto: Tournament): TournamentEntity {
    return new TournamentEntity(dto);
  }

  /**
   * Maps array of API DTOs to domain Tournament entities
   */
  static toDomainList(dtos: Tournament[]): TournamentEntity[] {
    return dtos.map((dto) => this.toDomain(dto));
  }
}

