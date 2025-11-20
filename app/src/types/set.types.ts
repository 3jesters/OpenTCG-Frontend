/**
 * OpenTCG Frontend - Card Set Types
 */

/**
 * Card set (collection of cards)
 */
export interface CardSet {
  author: string;
  setName: string;
  setIdentifier: string;
  version: string;
  totalCards: number;
  official: boolean;
  dateReleased: string;
  description: string;
  logoUrl?: string;
  series?: string;
  loadedAt?: string;
}

