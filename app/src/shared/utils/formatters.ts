/**
 * OpenTCG Frontend - Formatter Utilities
 * Functions for formatting data for display
 */

import { CountMap } from '../types/common.types';

/**
 * Format a date string to a localized date
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format a date string to a short date (e.g., "Jan 9, 1999")
 */
export const formatShortDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
};

/**
 * Format a date string to just the year
 */
export const formatYear = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    return date.getFullYear().toString();
  } catch {
    return dateString;
  }
};

/**
 * Format a number with thousands separators
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US');
};

/**
 * Format card name for display (capitalize properly)
 */
export const formatCardName = (name: string): string => {
  return name;
};

/**
 * Format enum value to display text (e.g., RARE_HOLO -> Rare Holo)
 */
export const formatEnumValue = (value: string): string => {
  return value
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Format energy cost for display (e.g., [FIRE, FIRE, COLORLESS] -> "2 Fire + 1 Colorless")
 */
export const formatEnergyCost = (energyCost: string[]): string => {
  if (!energyCost || energyCost.length === 0) return 'Free';
  
  const counts: CountMap = {};
  energyCost.forEach((type) => {
    counts[type] = (counts[type] || 0) + 1;
  });
  
  return Object.entries(counts)
    .map(([type, count]) => `${count} ${formatEnumValue(type)}`)
    .join(' + ');
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

