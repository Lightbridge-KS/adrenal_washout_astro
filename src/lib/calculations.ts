/**
 * Core calculation logic for Adrenal Washout Calculator
 * Based on established radiological formulas for CT washout analysis
 */

import type { HUValues, WashoutResults, InterpretationType, ClinicalThresholds } from './types';

// Standard clinical thresholds
const DEFAULT_THRESHOLDS: ClinicalThresholds = {
  apwBenignThreshold: 60,  // APW >60% suggests benign adenoma
  rpwBenignThreshold: 40,  // RPW >40% suggests benign adenoma
};

/**
 * Calculate Absolute Percentage Washout (APW)
 * Formula: [(Enhanced HU - Delayed HU) / (Enhanced HU - Non-contrast HU)] × 100
 */
export function calculateAPW(nc: number, enhanced: number, delayed: number): number | null {
  // Check for division by zero
  const denominator = enhanced - nc;
  if (denominator === 0) {
    return null;
  }

  const apw = ((enhanced - delayed) / denominator) * 100;

  // APW can theoretically be negative or >100%, but we'll allow these edge cases
  // and handle interpretation accordingly
  return apw;
}

/**
 * Calculate Relative Percentage Washout (RPW)
 * Formula: [(Enhanced HU - Delayed HU) / Enhanced HU] × 100
 */
export function calculateRPW(enhanced: number, delayed: number): number | null {
  // Check for division by zero
  if (enhanced === 0) {
    return null;
  }

  const rpw = ((enhanced - delayed) / enhanced) * 100;

  // RPW can theoretically be negative or >100%, but we'll allow these edge cases
  return rpw;
}

/**
 * Interpret APW value based on clinical thresholds
 */
export function interpretAPW(
  apw: number | null,
  threshold: number = DEFAULT_THRESHOLDS.apwBenignThreshold
): InterpretationType {
  if (apw === null) {
    return 'insufficient-data';
  }

  if (apw < 0 || apw > 100) {
    // Unusual values might indicate measurement error
    return 'invalid-input';
  }

  // APW >60% typically indicates benign adenoma
  return apw > threshold ? 'benign-adenoma' : 'indeterminate';
}

/**
 * Interpret RPW value based on clinical thresholds
 */
export function interpretRPW(
  rpw: number | null,
  threshold: number = DEFAULT_THRESHOLDS.rpwBenignThreshold
): InterpretationType {
  if (rpw === null) {
    return 'insufficient-data';
  }

  if (rpw < 0 || rpw > 100) {
    // Unusual values might indicate measurement error
    return 'invalid-input';
  }

  // RPW >40% typically indicates benign adenoma
  return rpw > threshold ? 'benign-adenoma' : 'indeterminate';
}

/**
 * Determine overall interpretation based on both APW and RPW
 */
export function getOverallInterpretation(
  apwInterpretation: InterpretationType,
  rpwInterpretation: InterpretationType
): InterpretationType {
  // If either calculation failed, overall is insufficient
  if (apwInterpretation === 'insufficient-data' || rpwInterpretation === 'insufficient-data') {
    return 'insufficient-data';
  }

  // If either has invalid input, overall is invalid
  if (apwInterpretation === 'invalid-input' || rpwInterpretation === 'invalid-input') {
    return 'invalid-input';
  }

  // Both indicate benign adenoma - strong confidence
  if (apwInterpretation === 'benign-adenoma' && rpwInterpretation === 'benign-adenoma') {
    return 'benign-adenoma';
  }

  // At least one indicates benign - still likely benign but note discordance
  if (apwInterpretation === 'benign-adenoma' || rpwInterpretation === 'benign-adenoma') {
    // Could add a 'likely-benign' type, but keeping it simple for now
    return 'benign-adenoma';
  }

  // Both are indeterminate
  return 'indeterminate';
}

/**
 * Perform complete washout calculation and interpretation
 */
export function calculateWashout(
  values: HUValues,
  thresholds: ClinicalThresholds = DEFAULT_THRESHOLDS
): WashoutResults {
  const { nonContrast, enhanced, delayed } = values;

  // Calculate APW and RPW
  const apw = calculateAPW(nonContrast, enhanced, delayed);
  const rpw = calculateRPW(enhanced, delayed);

  // Interpret results
  const apwInterpretation = interpretAPW(apw, thresholds.apwBenignThreshold);
  const rpwInterpretation = interpretRPW(rpw, thresholds.rpwBenignThreshold);
  const overallInterpretation = getOverallInterpretation(apwInterpretation, rpwInterpretation);

  // Determine if calculation is valid
  const isValid = apw !== null && rpw !== null &&
    apwInterpretation !== 'invalid-input' &&
    rpwInterpretation !== 'invalid-input';

  // Generate appropriate messages
  let errorMessage: string | undefined;
  let warningMessage: string | undefined;

  if (!isValid) {
    if (apw === null && enhanced === nonContrast) {
      errorMessage = 'Enhanced and non-contrast values cannot be equal (division by zero)';
    } else if (rpw === null && enhanced === 0) {
      errorMessage = 'Enhanced value cannot be zero';
    } else if (apwInterpretation === 'invalid-input' || rpwInterpretation === 'invalid-input') {
      errorMessage = 'Calculated washout values are outside expected range (0-100%)';
    }
  }

  // Check for discordant results
  if (isValid && apwInterpretation !== rpwInterpretation) {
    warningMessage = 'APW and RPW show discordant results. Consider clinical context.';
  }

  // Check for unusual but valid scenarios
  if (isValid) {
    if (delayed > enhanced) {
      warningMessage = 'Delayed HU is higher than enhanced HU (negative washout). This is unusual and may indicate measurement error or enhancement progression.';
    } else if (enhanced < nonContrast) {
      warningMessage = 'Enhanced HU is lower than non-contrast HU. Please verify measurements.';
    }
  }

  return {
    apw: apw !== null ? Math.round(apw * 10) / 10 : null,  // Round to 1 decimal
    rpw: rpw !== null ? Math.round(rpw * 10) / 10 : null,  // Round to 1 decimal
    apwInterpretation,
    rpwInterpretation,
    overallInterpretation,
    isValid,
    errorMessage,
    warningMessage,
  };
}

/**
 * Format percentage value for display
 */
export function formatPercentage(value: number | null): string {
  if (value === null) {
    return 'N/A';
  }
  return `${value.toFixed(1)}%`;
}

/**
 * Get interpretation label for display
 */
export function getInterpretationLabel(interpretation: InterpretationType): string {
  switch (interpretation) {
    case 'benign-adenoma':
      return 'Benign Adenoma';
    case 'indeterminate':
      return 'Indeterminate';
    case 'insufficient-data':
      return 'Insufficient Data';
    case 'invalid-input':
      return 'Invalid Input';
    default:
      return 'Unknown';
  }
}

/**
 * Get severity level for visual styling
 */
export function getSeverityLevel(interpretation: InterpretationType): 'success' | 'warning' | 'error' | 'info' {
  switch (interpretation) {
    case 'benign-adenoma':
      return 'success';
    case 'indeterminate':
      return 'warning';
    case 'insufficient-data':
    case 'invalid-input':
      return 'error';
    default:
      return 'info';
  }
}