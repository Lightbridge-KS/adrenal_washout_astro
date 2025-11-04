/**
 * Results Display Component - Shows calculated washout percentages with interpretation
 */

import React from 'react';
import type { WashoutResults, InterpretationType } from '../../lib/types';
import { formatPercentage, getInterpretationLabel, getSeverityLevel } from '../../lib/calculations';

interface ResultsDisplayProps {
  /** Calculation results to display */
  results: WashoutResults | null;
  /** Whether results are currently loading/calculating */
  isCalculating?: boolean;
  /** Additional CSS classes */
  className?: string;
}

interface ResultCardProps {
  title: string;
  value: number | null;
  interpretation: InterpretationType;
  threshold: string;
  description?: string;
}

const ResultCard: React.FC<ResultCardProps> = ({
  title,
  value,
  interpretation,
  threshold,
  description
}) => {
  const severity = getSeverityLevel(interpretation);
  const percentage = value !== null ? value : 0;
  const isValid = value !== null && interpretation !== 'insufficient-data' && interpretation !== 'invalid-input';

  // Color schemes based on severity
  const colorSchemes = {
    success: {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      badge: 'bg-green-100 text-green-800 border-green-300',
      progress: 'bg-green-500',
      progressBg: 'bg-green-100'
    },
    warning: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-800',
      badge: 'bg-amber-100 text-amber-800 border-amber-300',
      progress: 'bg-amber-500',
      progressBg: 'bg-amber-100'
    },
    error: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      badge: 'bg-red-100 text-red-800 border-red-300',
      progress: 'bg-red-500',
      progressBg: 'bg-red-100'
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      badge: 'bg-blue-100 text-blue-800 border-blue-300',
      progress: 'bg-blue-500',
      progressBg: 'bg-blue-100'
    }
  };

  const colors = colorSchemes[severity];

  return (
    <div className={`p-4 rounded-lg border ${colors.bg} ${colors.border}`}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{title}</h3>
          {description && (
            <p className="text-xs text-gray-600 mt-1">{description}</p>
          )}
        </div>
        <span className={`text-2xl font-bold ${colors.text}`}>
          {formatPercentage(value)}
        </span>
      </div>

      {/* Progress bar visualization */}
      {isValid && (
        <div className="mb-3">
          <div className={`h-2 rounded-full ${colors.progressBg} overflow-hidden`}>
            <div
              className={`h-full ${colors.progress} transition-all duration-500 ease-out`}
              style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">{threshold}</p>
        </div>
      )}

      {/* Interpretation badge */}
      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border ${colors.badge}`}>
        {getInterpretationLabel(interpretation)}
      </div>
    </div>
  );
};

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  results,
  isCalculating = false,
  className = ''
}) => {
  // Show placeholder while calculating
  if (isCalculating) {
    return (
      <div className={`${className}`}>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  // Show empty state if no results
  if (!results) {
    return (
      <div className={`text-center py-8 ${className}`}>
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-gray-500">Enter HU values to calculate washout</p>
      </div>
    );
  }

  const { apw, rpw, apwInterpretation, rpwInterpretation, errorMessage, warningMessage, isValid } = results;

  // Show error state
  if (!isValid && errorMessage) {
    return (
      <div className={`${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg
              className="w-5 h-5 text-red-600 mt-0.5 mr-3"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-red-800">Calculation Error</h3>
              <p className="mt-1 text-sm text-red-700">{errorMessage}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Warning message if present */}
      {warningMessage && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start">
            <svg
              className="w-5 h-5 text-amber-600 mt-0.5 mr-3"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <div>
              <h3 className="text-sm font-medium text-amber-800">Note</h3>
              <p className="mt-1 text-sm text-amber-700">{warningMessage}</p>
            </div>
          </div>
        </div>
      )}

      {/* APW Result */}
      <ResultCard
        title="APW (Absolute Percentage Washout)"
        value={apw}
        interpretation={apwInterpretation}
        threshold="Threshold: >60% suggests benign adenoma"
        description="(Enhanced - Delayed) / (Enhanced - Non-contrast) × 100"
      />

      {/* RPW Result */}
      <ResultCard
        title="RPW (Relative Percentage Washout)"
        value={rpw}
        interpretation={rpwInterpretation}
        threshold="Threshold: >40% suggests benign adenoma"
        description="(Enhanced - Delayed) / Enhanced × 100"
      />

      {/* Overall interpretation summary */}
      {isValid && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">Clinical Interpretation</h3>
          <p className="text-sm text-blue-800">
            {apwInterpretation === 'benign-adenoma' && rpwInterpretation === 'benign-adenoma' && (
              'Both APW and RPW suggest benign adenoma. High confidence in diagnosis.'
            )}
            {apwInterpretation === 'benign-adenoma' && rpwInterpretation !== 'benign-adenoma' && (
              'APW suggests benign adenoma but RPW is below threshold. Consider clinical context.'
            )}
            {apwInterpretation !== 'benign-adenoma' && rpwInterpretation === 'benign-adenoma' && (
              'RPW suggests benign adenoma but APW is below threshold. Consider clinical context.'
            )}
            {apwInterpretation === 'indeterminate' && rpwInterpretation === 'indeterminate' && (
              'Both APW and RPW are below diagnostic thresholds. Further evaluation may be needed.'
            )}
          </p>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;