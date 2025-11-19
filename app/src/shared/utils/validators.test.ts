/**
 * OpenTCG Frontend - Validator Tests
 */

import {
  isValidCardId,
  isValidSearchQuery,
  isInRange,
  validatePagination,
  sanitizeSearchQuery,
} from './validators';

describe('validators', () => {
  describe('isValidCardId', () => {
    it('should validate correct card ID format', () => {
      const result = isValidCardId('pokemon-base-set-v1.0-pikachu-25');
      expect(result).toBe(true);
    });

    it('should reject invalid card ID format', () => {
      const result = isValidCardId('invalid-id');
      expect(result).toBe(false);
    });
  });

  describe('isValidSearchQuery', () => {
    it('should validate non-empty query', () => {
      const result = isValidSearchQuery('Pikachu');
      expect(result).toBe(true);
    });

    it('should reject empty query', () => {
      const result = isValidSearchQuery('');
      expect(result).toBe(false);
    });

    it('should reject whitespace-only query', () => {
      const result = isValidSearchQuery('   ');
      expect(result).toBe(false);
    });

    it('should reject too long query', () => {
      const longQuery = 'a'.repeat(101);
      const result = isValidSearchQuery(longQuery);
      expect(result).toBe(false);
    });
  });

  describe('isInRange', () => {
    it('should validate value in range', () => {
      const result = isInRange(5, 1, 10);
      expect(result).toBe(true);
    });

    it('should reject value below range', () => {
      const result = isInRange(0, 1, 10);
      expect(result).toBe(false);
    });

    it('should reject value above range', () => {
      const result = isInRange(11, 1, 10);
      expect(result).toBe(false);
    });
  });

  describe('validatePagination', () => {
    it('should validate correct pagination', () => {
      const result = validatePagination(50, 0);
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should reject limit less than 1', () => {
      const result = validatePagination(0, 0);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Limit must be at least 1');
    });

    it('should reject limit greater than 500', () => {
      const result = validatePagination(501, 0);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Limit cannot exceed 500');
    });

    it('should reject negative offset', () => {
      const result = validatePagination(50, -1);
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Offset cannot be negative');
    });
  });

  describe('sanitizeSearchQuery', () => {
    it('should remove angle brackets', () => {
      const result = sanitizeSearchQuery('<script>alert("xss")</script>');
      expect(result).not.toContain('<');
      expect(result).not.toContain('>');
    });

    it('should trim whitespace', () => {
      const result = sanitizeSearchQuery('  Pikachu  ');
      expect(result).toBe('Pikachu');
    });

    it('should keep valid characters', () => {
      const result = sanitizeSearchQuery('Pikachu-EX 123');
      expect(result).toBe('Pikachu-EX 123');
    });
  });
});

