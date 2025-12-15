/**
 * OpenTCG Frontend - Energy Selection Modal
 * Modal for selecting energy cards to discard as attack cost
 */

import React, { useState, useMemo } from 'react';
import { EnergyRequirement } from '../../../application/utils/attackUtils';
import { CardSummary, CardDetail } from '../../../../../../types';
import { EnergyType } from '../../../../../../types/enums';
import { GameCard } from '../GameCard';

interface EnergySelectionModalProps {
  isOpen: boolean;
  requirement: EnergyRequirement;
  availableEnergy: string[]; // Array of energy card IDs attached to the Pokemon
  playerCards?: Map<string, CardSummary>;
  message: string; // Human-readable message from server
  onConfirm: (selectedEnergyIds: string[]) => void;
  onCancel: () => void;
  onCardDoubleClick?: (cardId: string) => void;
}

/**
 * Get energy type from card data
 * CardDetail extends CardSummary and has energyType property
 */
function getEnergyType(card: CardSummary | undefined): EnergyType | undefined {
  if (!card) return undefined;
  
  // Check if it's a CardDetail with energyType
  // CardDetail extends CardSummary and includes energyType for energy cards
  if ('energyType' in card) {
    const cardDetail = card as CardDetail;
    return cardDetail.energyType;
  }
  
  return undefined;
}

export const EnergySelectionModal: React.FC<EnergySelectionModalProps> = ({
  isOpen,
  requirement,
  availableEnergy,
  playerCards,
  message,
  onConfirm,
  onCancel,
  onCardDoubleClick,
}) => {
  // Track selection by index to handle duplicate card IDs
  const [selectedIndices, setSelectedIndices] = useState<Set<number>>(
    new Set()
  );

  // Filter available energy by type if required
  const filteredEnergy = useMemo(() => {
    if (!requirement.energyType) {
      return availableEnergy;
    }

    return availableEnergy.filter((energyId) => {
      const card = playerCards?.get(energyId);
      const energyType = getEnergyType(card);
      return energyType === requirement.energyType;
    });
  }, [availableEnergy, requirement.energyType, playerCards]);

  // Reset selection when modal opens/closes or requirement changes
  React.useEffect(() => {
    if (isOpen) {
      setSelectedIndices(new Set());
    }
  }, [isOpen, requirement.amount, requirement.energyType]);

  if (!isOpen) {
    return null;
  }

  const handleEnergyClick = (index: number) => {
    const newSelection = new Set(selectedIndices);
    
    if (newSelection.has(index)) {
      // Deselect this card
      newSelection.delete(index);
    } else {
      // Select this card
      if (requirement.amount === 'all') {
        // For "all" requirement, just add this card (user can select all individually)
        newSelection.add(index);
      } else {
        // Select up to required amount
        if (newSelection.size < requirement.amount) {
          newSelection.add(index);
        }
      }
    }
    
    setSelectedIndices(newSelection);
  };

  const handleConfirm = () => {
    if (validateSelection()) {
      // Map selected indices back to card IDs, filtering out any undefined values
      const selectedEnergyIds = Array.from(selectedIndices)
        .map((index) => filteredEnergy[index])
        .filter((id): id is string => id !== undefined);
      onConfirm(selectedEnergyIds);
    }
  };

  const validateSelection = (): boolean => {
    if (requirement.amount === 'all') {
      return selectedIndices.size === filteredEnergy.length && selectedIndices.size > 0;
    } else {
      return selectedIndices.size === requirement.amount;
    }
  };

  const isConfirmEnabled = validateSelection();
  const requiredCount =
    requirement.amount === 'all'
      ? filteredEnergy.length
      : requirement.amount;
  const selectedCount = selectedIndices.size;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Select Energy to Discard
          </h2>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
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
          </button>
        </div>

        {/* Message */}
        <p className="text-gray-600 mb-6">{message}</p>

        {/* Energy cards grid */}
        {filteredEnergy.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {requirement.energyType
              ? `No ${requirement.energyType} Energy cards available`
              : 'No energy cards available'}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
              {filteredEnergy.map((energyId, index) => {
                const card = playerCards?.get(energyId);
                const isSelected = selectedIndices.has(index);
                const energyType = getEnergyType(card);
                const matchesRequirement =
                  !requirement.energyType ||
                  energyType === requirement.energyType;

                return (
                  <button
                    key={`${energyId}-${index}`}
                    onClick={() => handleEnergyClick(index)}
                    disabled={
                      !matchesRequirement ||
                      (!isSelected &&
                        requirement.amount !== 'all' &&
                        selectedCount >= requiredCount)
                    }
                    className={`
                      flex flex-col items-center p-3 border-2 rounded-lg transition-all transform
                      ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50 scale-105'
                          : matchesRequirement &&
                            (requirement.amount === 'all' ||
                              selectedCount < requiredCount)
                          ? 'border-gray-300 hover:border-blue-400 hover:bg-gray-50 cursor-pointer'
                          : 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                      }
                    `}
                  >
                    <div className="w-20 h-28 mb-2">
                      <GameCard
                        cardId={energyId}
                        card={card}
                        isFaceDown={false}
                        onDoubleClick={
                          onCardDoubleClick
                            ? () => onCardDoubleClick(energyId)
                            : undefined
                        }
                      />
                    </div>
                    {energyType && (
                      <div className="text-xs text-center text-gray-600">
                        {energyType}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selection count */}
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm text-gray-600">
                {requirement.amount === 'all' ? (
                  <span>
                    Selected: {selectedCount} / {filteredEnergy.length} (all)
                  </span>
                ) : (
                  <span>
                    Selected: {selectedCount} / {requiredCount}
                    {selectedCount < requiredCount &&
                      ` (Select ${requiredCount - selectedCount} more)`}
                  </span>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3">
              <button
                onClick={onCancel}
                className="px-6 py-2 rounded-lg font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={!isConfirmEnabled}
                className={`
                  px-6 py-2 rounded-lg font-medium transition-colors
                  ${
                    isConfirmEnabled
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                Confirm
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default EnergySelectionModal;

