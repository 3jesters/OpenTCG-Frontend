/**
 * OpenTCG Frontend - Validator Utilities
 * Input validation functions
 */

/**
 * Validate if a string is a valid card ID
 */
export const isValidCardId = (cardId: string): boolean => {
  // Card ID format: author-setname-version-cardname-number
  // Example: pokemon-base-set-v1.0-alakazam-1
  return /^[a-z0-9]+-[a-z0-9-]+-v\d+\.\d+-[a-z0-9-]+-\d+$/i.test(cardId);
};

/**
 * Validate if a string is a valid search query
 */
export const isValidSearchQuery = (query: string): boolean => {
  return query.trim().length > 0 && query.length <= 100;
};

/**
 * Validate if a number is within range
 */
export const isInRange = (value: number, min: number, max: number): boolean => {
  return value >= min && value <= max;
};

/**
 * Validate pagination parameters
 */
export const validatePagination = (limit: number, offset: number): { valid: boolean; error?: string } => {
  if (limit < 1) {
    return { valid: false, error: 'Limit must be at least 1' };
  }
  if (limit > 500) {
    return { valid: false, error: 'Limit cannot exceed 500' };
  }
  if (offset < 0) {
    return { valid: false, error: 'Offset cannot be negative' };
  }
  return { valid: true };
};

/**
 * Sanitize search query (remove special characters that could cause issues)
 */
export const sanitizeSearchQuery = (query: string): string => {
  return query.trim().replace(/[<>]/g, '');
};

