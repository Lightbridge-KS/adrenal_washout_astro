/**
 * Type definitions for Adrenal Washout Calculator
 */

/**
 * Hounsfield Unit (HU) values for different phases of CT scan
 */
export interface HUValues {
  /** Non-contrast phase HU value */
  nonContrast: number;
  /** Enhanced (portal venous) phase HU value */
  enhanced: number;
  /** Delayed (15-minute) phase HU value */
  delayed: number;
}

/**
 * Types of clinical interpretation based on washout percentages
 */
export type InterpretationType =
  | 'benign-adenoma'      // APW >60% or RPW >40%
  | 'indeterminate'       // Below thresholds
  | 'insufficient-data'   // Cannot calculate
  | 'invalid-input';      // Input validation failed

/**
 * Severity level for visual indicators
 */
export type SeverityLevel =
  | 'success'   // Green - benign
  | 'warning'   // Amber - indeterminate
  | 'error'     // Red - concerning
  | 'info';     // Blue - neutral

/**
 * Result of washout calculations
 */
export interface WashoutResults {
  /** Absolute Percentage Washout value (0-100) */
  apw: number | null;
  /** Relative Percentage Washout value (0-100) */
  rpw: number | null;
  /** Clinical interpretation based on APW */
  apwInterpretation: InterpretationType;
  /** Clinical interpretation based on RPW */
  rpwInterpretation: InterpretationType;
  /** Overall interpretation (considers both APW and RPW) */
  overallInterpretation: InterpretationType;
  /** Whether the calculation is valid */
  isValid: boolean;
  /** Error message if calculation failed */
  errorMessage?: string;
  /** Warning message for edge cases */
  warningMessage?: string;
}

/**
 * Validation result for input values
 */
export interface ValidationResult {
  /** Whether the input is valid */
  isValid: boolean;
  /** Error message if validation failed */
  errorMessage?: string;
  /** Field-specific errors */
  fieldErrors?: {
    nonContrast?: string;
    enhanced?: string;
    delayed?: string;
  };
}

/**
 * Clinical thresholds for interpretation
 */
export interface ClinicalThresholds {
  /** APW threshold for benign adenoma (typically 60%) */
  apwBenignThreshold: number;
  /** RPW threshold for benign adenoma (typically 40%) */
  rpwBenignThreshold: number;
}

/**
 * Sample case data for demonstration
 */
export interface SampleCase {
  /** Case identifier */
  id: string;
  /** Case description */
  description: string;
  /** HU values for this case */
  values: HUValues;
  /** Expected clinical outcome */
  expectedOutcome: string;
}