/**
 * HU Input Component - Reusable input field for Hounsfield Unit values
 */

import React from 'react';
import type { ChangeEvent, FocusEvent } from 'react';

interface HUInputProps {
  /** Unique identifier for the input */
  id: string;
  /** Label text to display */
  label: string;
  /** Current value (number or empty string for controlled component) */
  value: number | '';
  /** Callback when value changes */
  onChange: (value: number | '') => void;
  /** Optional placeholder text */
  placeholder?: string;
  /** Error message to display */
  error?: string;
  /** Helper text to display below input */
  helperText?: string;
  /** Whether the field is required */
  required?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Callback when input loses focus */
  onBlur?: () => void;
  /** Tab index for keyboard navigation */
  tabIndex?: number;
}

const HUInput: React.FC<HUInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'Enter HU value',
  error,
  helperText,
  required = false,
  className = '',
  onBlur,
  tabIndex,
}) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;

    // Allow empty string for clearing
    if (inputValue === '') {
      onChange('');
      return;
    }

    // Allow negative numbers and decimals
    const regex = /^-?\d*\.?\d*$/;
    if (regex.test(inputValue)) {
      // Check if it's a valid partial input (like "-" or ".")
      if (inputValue === '-' || inputValue === '.' || inputValue === '-.') {
        // Keep as string temporarily
        return;
      }

      const parsed = parseFloat(inputValue);
      if (!isNaN(parsed)) {
        onChange(parsed);
      } else {
        // Keep the current value if parsing fails
        onChange(value);
      }
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    // Clean up any partial inputs on blur
    const inputValue = e.target.value;
    if (inputValue === '-' || inputValue === '.' || inputValue === '-.') {
      onChange('');
    }
    onBlur?.();
  };

  const hasError = Boolean(error);

  return (
    <div className={`mb-4 ${className}`}>
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-2 ${
          hasError ? 'text-red-600' : 'text-gray-700'
        }`}
      >
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          tabIndex={tabIndex}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? `${id}-error` : helperText ? `${id}-helper` : undefined
          }
          className={`
            w-full px-4 py-3
            text-gray-900 placeholder-gray-400
            bg-white border rounded-lg
            transition-all duration-200
            focus:outline-none focus:ring-2
            ${
              hasError
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'
            }
            hover:border-gray-400
          `}
        />

        {/* Unit label */}
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
          HU
        </span>
      </div>

      {/* Error message */}
      {hasError && (
        <p
          id={`${id}-error`}
          className="mt-2 text-sm text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}

      {/* Helper text */}
      {helperText && !hasError && (
        <p
          id={`${id}-helper`}
          className="mt-2 text-sm text-gray-500"
        >
          {helperText}
        </p>
      )}
    </div>
  );
};

export default HUInput;