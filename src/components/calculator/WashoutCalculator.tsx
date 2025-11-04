/**
 * Main Adrenal Washout Calculator Component
 */

import React, { useState, useEffect, useCallback } from 'react';
import HUInput from './HUInput';
import ResultsDisplay from './ResultsDisplay';
import { calculateWashout } from '../../lib/calculations';
import { validateHUValues, SAMPLE_CASES } from '../../lib/validation';
import type { HUValues, WashoutResults, ValidationResult } from '../../lib/types';

interface WashoutCalculatorProps {
  /** Additional CSS classes */
  className?: string;
  /** Whether to show the calculator in a sticky position on desktop */
  sticky?: boolean;
}

const WashoutCalculator: React.FC<WashoutCalculatorProps> = ({
  className = '',
  sticky = false
}) => {
  // State for input values
  const [nonContrast, setNonContrast] = useState<number | ''>('');
  const [enhanced, setEnhanced] = useState<number | ''>('');
  const [delayed, setDelayed] = useState<number | ''>('');

  // State for validation and results
  const [validation, setValidation] = useState<ValidationResult>({ isValid: false });
  const [results, setResults] = useState<WashoutResults | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Load saved values from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('washoutCalculatorValues');
      if (saved) {
        try {
          const values = JSON.parse(saved);
          setNonContrast(values.nonContrast || '');
          setEnhanced(values.enhanced || '');
          setDelayed(values.delayed || '');
        } catch (e) {
          console.error('Error loading saved values:', e);
        }
      }
    }
  }, []);

  // Validate and calculate whenever inputs change
  useEffect(() => {
    // Skip if any field is empty
    if (nonContrast === '' || enhanced === '' || delayed === '') {
      setResults(null);
      setValidation({ isValid: false });
      return;
    }

    const values: HUValues = {
      nonContrast: nonContrast as number,
      enhanced: enhanced as number,
      delayed: delayed as number
    };

    // Validate inputs
    const validationResult = validateHUValues(values);
    setValidation(validationResult);

    if (validationResult.isValid) {
      // Show calculating state briefly for better UX
      setIsCalculating(true);

      // Calculate washout
      const calculationResults = calculateWashout(values);

      // Add a small delay to show calculation animation
      setTimeout(() => {
        setResults(calculationResults);
        setIsCalculating(false);
      }, 300);

      // Save to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('washoutCalculatorValues', JSON.stringify(values));
      }
    } else {
      setResults(null);
    }
  }, [nonContrast, enhanced, delayed]);

  // Clear all inputs
  const handleClearAll = useCallback(() => {
    setNonContrast('');
    setEnhanced('');
    setDelayed('');
    setResults(null);
    setValidation({ isValid: false });
    if (typeof window !== 'undefined') {
      localStorage.removeItem('washoutCalculatorValues');
    }
  }, []);

  // Load sample values
  const handleLoadSample = useCallback((sampleId: string) => {
    const sample = SAMPLE_CASES.find(s => s.id === sampleId);
    if (sample) {
      setNonContrast(sample.values.nonContrast);
      setEnhanced(sample.values.enhanced);
      setDelayed(sample.values.delayed);
    }
  }, []);

  // Get field-specific errors
  const getFieldError = (field: 'nonContrast' | 'enhanced' | 'delayed'): string | undefined => {
    return validation.fieldErrors?.[field];
  };

  const containerClasses = sticky
    ? 'lg:sticky lg:top-8'
    : '';

  return (
    <div className={`${containerClasses} ${className}`}>
      <div className="bg-white rounded-xl shadow-lg p-6 lg:p-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Calculator
          </h2>
          <p className="text-gray-600">
            Enter Hounsfield Unit (HU) values from CT scan phases
          </p>
        </div>

        {/* Input Fields */}
        <div className="space-y-4">
          <HUInput
            id="noncontrast"
            label="Non-contrast"
            value={nonContrast}
            onChange={setNonContrast}
            error={getFieldError('nonContrast')}
            helperText="Pre-contrast baseline measurement"
            required
            tabIndex={1}
          />

          <HUInput
            id="enhanced"
            label="Enhanced (Portal Venous)"
            value={enhanced}
            onChange={setEnhanced}
            error={getFieldError('enhanced')}
            helperText="60-70 seconds post-contrast"
            required
            tabIndex={2}
          />

          <HUInput
            id="delayed"
            label="Delayed (15 minutes)"
            value={delayed}
            onChange={setDelayed}
            error={getFieldError('delayed')}
            helperText="15 minutes post-contrast"
            required
            tabIndex={3}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6 mb-6">
          <button
            onClick={handleClearAll}
            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium
                     hover:bg-gray-200 transition-colors duration-200
                     focus:outline-none focus:ring-2 focus:ring-gray-500/20"
            tabIndex={4}
          >
            Clear All
          </button>

          <div className="relative flex-1">
            <select
              onChange={(e) => {
                if (e.target.value) {
                  handleLoadSample(e.target.value);
                  e.target.value = ''; // Reset the select
                }
              }}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-medium
                       hover:bg-blue-700 transition-colors duration-200 cursor-pointer
                       focus:outline-none focus:ring-2 focus:ring-blue-500/20 appearance-none text-center"
              defaultValue=""
              tabIndex={5}
            >
              <option value="" disabled>Load Sample</option>
              {SAMPLE_CASES.map(sample => (
                <option key={sample.id} value={sample.id}>
                  {sample.description}
                </option>
              ))}
            </select>
            <svg
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Validation Error Message */}
        {validation.errorMessage && !validation.isValid && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              <span className="font-medium">Note:</span> {validation.errorMessage}
            </p>
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-gray-200 my-6"></div>

        {/* Results Display */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Results
          </h3>
          <ResultsDisplay
            results={results}
            isCalculating={isCalculating}
          />
        </div>

        {/* Footer info */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500 text-center">
            Results should be interpreted in clinical context. Consult guidelines below for detailed interpretation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WashoutCalculator;