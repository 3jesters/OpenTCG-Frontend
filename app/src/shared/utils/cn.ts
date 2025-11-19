/**
 * OpenTCG Frontend - Class Name Utility
 * Wrapper around clsx for conditional class names
 */

import clsx, { ClassValue } from 'clsx';

/**
 * Combine class names conditionally
 * Usage: cn('base-class', condition && 'conditional-class', { 'obj-class': condition })
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

