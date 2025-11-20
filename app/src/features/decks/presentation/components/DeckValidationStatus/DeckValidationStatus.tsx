/**
 * OpenTCG Frontend - Deck Validation Status Component
 * Displays validation results for a deck
 */

import React from 'react';
import { ValidationResult } from '../../../domain/types/deck.types';

interface DeckValidationStatusProps {
  validation: ValidationResult;
}

export const DeckValidationStatus: React.FC<DeckValidationStatusProps> = ({ validation }) => {
  return (
    <div className="space-y-3">
      {/* Status Badge */}
      <div className="flex items-center gap-2">
        {validation.isValid ? (
          <>
            <svg
              className="w-5 h-5 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-semibold text-green-800">Deck is Valid</span>
          </>
        ) : (
          <>
            <svg
              className="w-5 h-5 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-semibold text-red-800">Deck is Invalid</span>
          </>
        )}
      </div>

      {/* Errors */}
      {validation.errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <h4 className="text-sm font-semibold text-red-900 mb-2">Errors:</h4>
          <ul className="space-y-1">
            {validation.errors.map((error, index) => (
              <li key={index} className="flex items-start text-sm text-red-800">
                <svg
                  className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {validation.warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <h4 className="text-sm font-semibold text-yellow-900 mb-2">Warnings:</h4>
          <ul className="space-y-1">
            {validation.warnings.map((warning, index) => (
              <li key={index} className="flex items-start text-sm text-yellow-800">
                <svg
                  className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Success message when valid and no warnings */}
      {validation.isValid && validation.errors.length === 0 && validation.warnings.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4">
          <p className="text-sm text-green-800">
            This deck meets all tournament requirements.
          </p>
        </div>
      )}
    </div>
  );
};

export default DeckValidationStatus;

