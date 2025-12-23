/**
 * OpenTCG Frontend - Card ID Utilities
 * Utility functions for normalizing card IDs to ensure server compatibility
 */

/**
 * Normalize cardId format to ensure double dashes before the number
 * Example: "pokemon-base-set-v1.0-staryu-67" -> "pokemon-base-set-v1.0-staryu--67"
 * Idempotent: won't change "pokemon-base-set-v1.0-staryu--67" (already correct)
 * 
 * @param cardId - The card ID to normalize
 * @returns Normalized card ID with double dashes before the number
 */
export function normalizeCardId(cardId: string): string {
  // Only normalize if there's a single dash before the number (not double dash)
  // Check if it already ends with -- followed by digits
  if (cardId.match(/--\d+$/)) {
    // Already has double dash, return as-is
    return cardId;
  }
  // Replace single dash before digits at the end with double dash
  return cardId.replace(/-(\d+)$/, '--$1');
}

/**
 * Normalize an array of card IDs
 * @param cardIds - Array of card IDs to normalize
 * @returns Array of normalized card IDs
 */
export function normalizeCardIds(cardIds: string[]): string[] {
  return cardIds.map(normalizeCardId);
}

/**
 * Normalize cardId in action data object
 * Handles all cardId fields: cardId, energyCardId, evolutionCardId, selectedCardIds, handCardIds
 * @param actionData - Action data object that may contain card IDs
 * @returns Action data with normalized card IDs
 */
export function normalizeActionDataCardIds(actionData: {
  cardId?: string;
  energyCardId?: string;
  evolutionCardId?: string;
  selectedCardIds?: string[];
  handCardIds?: string[];
  [key: string]: unknown;
}): typeof actionData {
  const normalized: typeof actionData = { ...actionData };

  if (normalized.cardId) {
    normalized.cardId = normalizeCardId(normalized.cardId);
  }

  if (normalized.energyCardId) {
    normalized.energyCardId = normalizeCardId(normalized.energyCardId);
  }

  if (normalized.evolutionCardId) {
    normalized.evolutionCardId = normalizeCardId(normalized.evolutionCardId);
  }

  if (normalized.selectedCardIds && Array.isArray(normalized.selectedCardIds)) {
    normalized.selectedCardIds = normalizeCardIds(normalized.selectedCardIds);
  }

  if (normalized.handCardIds && Array.isArray(normalized.handCardIds)) {
    normalized.handCardIds = normalizeCardIds(normalized.handCardIds);
  }

  return normalized;
}

