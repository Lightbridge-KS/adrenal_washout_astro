/**
 * Input validation logic for Adrenal Washout Calculator
 */

import type { HUValues, ValidationResult } from './types';

// Physiological limits for Hounsfield Units
const HU_MIN = -1000;  // Air
const HU_MAX = 3000;   // Dense bone/metal

/**
 * Validate a single HU value
 */
export function validateHUValue(value: number | string, fieldName: string): string | undefined {
  // Check if empty
  if (value === '' || value === null || value === undefined) {
    return `${fieldName} is required`;
  }

  // Convert to number if string
  const numValue = typeof value === 'string' ? parseFloat(value) : value;

  // Check if valid number
  if (isNaN(numValue)) {
    return `${fieldName} must be a valid number`;
  }

  // Check range
  if (numValue < HU_MIN || numValue > HU_MAX) {
    return `${fieldName} must be between ${HU_MIN} and ${HU_MAX} HU`;
  }

  return undefined;
}

/**
 * Validate all HU values and their relationships
 */
export function validateHUValues(values: Partial<HUValues>): ValidationResult {
  const fieldErrors: ValidationResult['fieldErrors'] = {};

  // Validate individual fields
  const ncError = validateHUValue(values.nonContrast as any, 'Non-contrast');
  const enhError = validateHUValue(values.enhanced as any, 'Enhanced');
  const delError = validateHUValue(values.delayed as any, 'Delayed');

  if (ncError) fieldErrors.nonContrast = ncError;
  if (enhError) fieldErrors.enhanced = enhError;
  if (delError) fieldErrors.delayed = delError;

  // If any field validation failed, return early
  if (Object.keys(fieldErrors).length > 0) {
    return {
      isValid: false,
      errorMessage: 'Please correct the input errors',
      fieldErrors,
    };
  }

  // All fields are valid numbers at this point
  const nc = values.nonContrast!;
  const enh = values.enhanced!;
  const del = values.delayed!;

  // Validate logical relationships between values
  const warnings: string[] = [];

  // Check for typical patterns
  if (enh <= nc) {
    warnings.push('Enhanced HU is typically higher than non-contrast HU');
  }

  if (del >= enh) {
    warnings.push('Delayed HU is typically lower than enhanced HU (indicating washout)');
  }

  // Check for division by zero scenarios
  if (enh === nc) {
    return {
      isValid: false,
      errorMessage: 'Enhanced and non-contrast values cannot be equal (would cause division by zero in APW calculation)',
    };
  }

  if (enh === 0) {
    return {
      isValid: false,
      errorMessage: 'Enhanced value cannot be zero (would cause division by zero in RPW calculation)',
    };
  }

  // Check for unrealistic scenarios
  if (nc > 100) {
    warnings.push('Non-contrast HU >100 is unusual for adrenal lesions');
  }

  if (enh < 40) {
    warnings.push('Enhanced HU <40 suggests minimal enhancement');
  }

  // If we have warnings but data is technically valid
  if (warnings.length > 0) {
    return {
      isValid: true,
      errorMessage: warnings.join('. '),
    };
  }

  return {
    isValid: true,
  };
}

/**
 * Check if a value represents a valid number
 */
export function isValidNumber(value: any): boolean {
  if (value === '' || value === null || value === undefined) {
    return false;
  }
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return !isNaN(num) && isFinite(num);
}

/**
 * Parse input value to number, handling common edge cases
 */
export function parseHUInput(value: string): number | '' {
  // Allow empty string for controlled components
  if (value === '') {
    return '';
  }

  // Remove any whitespace
  const trimmed = value.trim();

  // Allow negative sign and numbers only
  if (!/^-?\d*\.?\d*$/.test(trimmed)) {
    return '';
  }

  const parsed = parseFloat(trimmed);

  // Return empty string if parsing fails
  if (isNaN(parsed)) {
    return '';
  }

  return parsed;
}

/**
 * Format HU value for display
 */
export function formatHUValue(value: number | ''): string {
  if (value === '') {
    return '';
  }
  return value.toString();
}

/**
 * Sample cases for demonstration/testing
 */
export const SAMPLE_CASES = [
  {
    id: 'typical-adenoma',
    description: 'Typical benign adenoma',
    values: {
      nonContrast: 10,
      enhanced: 120,
      delayed: 50,
    },
    expectedOutcome: 'APW: 63.6%, RPW: 58.3% - Benign adenoma',
  },
  {
    id: 'indeterminate-lesion',
    description: 'Indeterminate adrenal mass',
    values: {
      nonContrast: 20,
      enhanced: 90,
      delayed: 65,
    },
    expectedOutcome: 'APW: 35.7%, RPW: 27.8% - Indeterminate',
  },
  {
    id: 'lipid-poor-adenoma',
    description: 'Lipid-poor adenoma',
    values: {
      nonContrast: 30,
      enhanced: 110,
      delayed: 60,
    },
    expectedOutcome: 'APW: 62.5%, RPW: 45.5% - Likely benign adenoma',
  },
];