/**
 * OpenTCG Frontend - Deck Entity
 * Domain entity with business logic for decks
 */

import { Deck as IDeck, DeckCard } from '../types/deck.types';

/**
 * Deck entity class with business logic
 */
export class Deck implements IDeck {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  tournamentId?: string;
  isValid: boolean;
  cards: DeckCard[];
  totalCards: number;

  constructor(data: IDeck) {
    this.id = data.id;
    this.name = data.name;
    this.createdBy = data.createdBy;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
    this.tournamentId = data.tournamentId;
    this.isValid = data.isValid;
    this.cards = data.cards || [];
    this.totalCards = data.totalCards || 0;
  }

  /**
   * Check if deck is associated with a tournament
   */
  isTournamentDeck(): boolean {
    return !!this.tournamentId;
  }

  /**
   * Check if deck is empty
   */
  isEmpty(): boolean {
    return this.cards.length === 0 || this.totalCards === 0;
  }

  /**
   * Get card count for a specific card
   */
  getCardQuantity(cardId: string): number {
    const deckCard = this.cards.find(c => c.cardId === cardId);
    return deckCard?.quantity || 0;
  }

  /**
   * Check if deck contains a specific card
   */
  hasCard(cardId: string): boolean {
    return this.getCardQuantity(cardId) > 0;
  }

  /**
   * Get unique card count (number of different cards)
   */
  getUniqueCardCount(): number {
    return this.cards.length;
  }

  /**
   * Get formatted creation date
   */
  getFormattedCreatedDate(): string {
    return new Date(this.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Get formatted updated date
   */
  getFormattedUpdatedDate(): string {
    return new Date(this.updatedAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /**
   * Get validation status display
   */
  getValidationStatusDisplay(): string {
    return this.isValid ? 'Valid' : 'Invalid';
  }

  /**
   * Get validation status color for UI
   */
  getValidationStatusColor(): string {
    return this.isValid ? 'green' : 'red';
  }

  /**
   * Check if deck was recently updated
   */
  isRecentlyUpdated(days: number = 7): boolean {
    const updatedDate = new Date(this.updatedAt);
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);
    return updatedDate >= daysAgo;
  }
}

