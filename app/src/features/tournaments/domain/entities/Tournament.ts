/**
 * OpenTCG Frontend - Tournament Entity
 * Domain entity with business logic for tournaments
 */

import { Tournament as ITournament, TournamentStatus, DeckRules } from '../types/tournament.types';

/**
 * Tournament entity class with business logic
 */
export class Tournament implements ITournament {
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
  setBannedCards: { setName: string; bannedCards: string[] }[];
  author: string;
  version: string;
  createdAt: string;
  updatedAt: string;

  constructor(data: ITournament) {
    this.id = data.id;
    this.name = data.name;
    this.status = data.status;
    this.format = data.format;
    this.regulationMark = data.regulationMark;
    this.startDate = data.startDate;
    this.endDate = data.endDate;
    this.maxParticipants = data.maxParticipants;
    this.currentParticipants = data.currentParticipants;
    this.deckRules = data.deckRules;
    this.bannedSets = data.bannedSets;
    this.setBannedCards = data.setBannedCards;
    this.author = data.author;
    this.version = data.version;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  /**
   * Check if tournament is active
   */
  isActive(): boolean {
    return this.status === TournamentStatus.ACTIVE;
  }

  /**
   * Check if tournament has started
   */
  hasStarted(): boolean {
    if (!this.startDate) return false;
    return new Date(this.startDate) <= new Date();
  }

  /**
   * Check if tournament has ended
   */
  hasEnded(): boolean {
    if (!this.endDate) return false;
    return new Date(this.endDate) <= new Date();
  }

  /**
   * Check if tournament is accepting participants
   */
  isAcceptingParticipants(): boolean {
    if (this.status !== TournamentStatus.ACTIVE) return false;
    if (!this.maxParticipants) return true;
    return (this.currentParticipants || 0) < this.maxParticipants;
  }

  /**
   * Check if a set is banned
   */
  isSetBanned(setName: string): boolean {
    return this.bannedSets.includes(setName);
  }

  /**
   * Check if a specific card is banned in a set
   */
  isCardBannedInSet(setName: string, cardName: string): boolean {
    const setBan = this.setBannedCards.find(b => b.setName === setName);
    if (!setBan) return false;
    return setBan.bannedCards.includes(cardName);
  }

  /**
   * Get restricted card copy limit
   */
  getCardCopyLimit(cardName: string): number | null {
    const restricted = this.deckRules.restrictedCards.find(
      r => r.cardName === cardName
    );
    return restricted ? restricted.maxCopies : null;
  }

  /**
   * Get status display text
   */
  getStatusDisplay(): string {
    switch (this.status) {
      case TournamentStatus.DRAFT:
        return 'Draft';
      case TournamentStatus.ACTIVE:
        return 'Active';
      case TournamentStatus.COMPLETED:
        return 'Completed';
      case TournamentStatus.CANCELLED:
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  }

  /**
   * Get status color for UI
   */
  getStatusColor(): string {
    switch (this.status) {
      case TournamentStatus.DRAFT:
        return 'gray';
      case TournamentStatus.ACTIVE:
        return 'green';
      case TournamentStatus.COMPLETED:
        return 'blue';
      case TournamentStatus.CANCELLED:
        return 'red';
      default:
        return 'gray';
    }
  }

  /**
   * Format date for display
   */
  formatDate(date?: string): string {
    if (!date) return 'TBA';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Get date range display
   */
  getDateRangeDisplay(): string {
    if (!this.startDate && !this.endDate) return 'Dates TBA';
    if (!this.endDate) return `Starting ${this.formatDate(this.startDate)}`;
    if (!this.startDate) return `Until ${this.formatDate(this.endDate)}`;
    return `${this.formatDate(this.startDate)} - ${this.formatDate(this.endDate)}`;
  }
}

