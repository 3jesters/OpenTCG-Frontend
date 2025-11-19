/**
 * OpenTCG Frontend - Formatter Tests
 */

import { formatDate, formatShortDate, formatYear, formatNumber, formatEnumValue } from './formatters';

describe('formatters', () => {
  describe('formatDate', () => {
    it('should format date string to localized date', () => {
      const result = formatDate('1999-01-09');
      expect(result).toContain('1999');
      expect(result).toContain('January');
      expect(result).toContain('9');
    });

    it('should return original string if invalid date', () => {
      const result = formatDate('invalid');
      expect(result).toBe('invalid');
    });
  });

  describe('formatShortDate', () => {
    it('should format date string to short date', () => {
      const result = formatShortDate('1999-01-09');
      expect(result).toContain('1999');
      expect(result).toContain('Jan');
    });
  });

  describe('formatYear', () => {
    it('should extract year from date string', () => {
      const result = formatYear('1999-01-09');
      expect(result).toBe('1999');
    });
  });

  describe('formatNumber', () => {
    it('should format number with thousands separators', () => {
      const result = formatNumber(1000);
      expect(result).toBe('1,000');
    });

    it('should format large numbers', () => {
      const result = formatNumber(1000000);
      expect(result).toBe('1,000,000');
    });
  });

  describe('formatEnumValue', () => {
    it('should format enum value to display text', () => {
      const result = formatEnumValue('RARE_HOLO');
      expect(result).toBe('Rare Holo');
    });

    it('should handle single word enums', () => {
      const result = formatEnumValue('COMMON');
      expect(result).toBe('Common');
    });
  });
});

