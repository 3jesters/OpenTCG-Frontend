/**
 * OpenTCG Frontend - Prize Counter Component
 * Displays remaining prize cards for a player
 */

import React from 'react';

interface PrizeCounterProps {
  prizeCount: number;
  isOpponent?: boolean;
  maxPrizes?: number;
}

/**
 * Component to display prize card count
 * Shows remaining prizes out of maximum (default 6)
 */
export const PrizeCounter: React.FC<PrizeCounterProps> = ({
  prizeCount,
  isOpponent = false,
}) => {
  // Handle undefined/null values
  const displayCount = prizeCount ?? 0;
  const isLow = displayCount <= 2;
  const isCritical = displayCount === 0;

  // Always render - don't hide even if count is 0
  return (
    <div
      className="flex flex-col items-center justify-center"
      role="status"
      aria-label={`${isOpponent ? "Opponent's" : 'Your'} prizes: ${displayCount} remaining`}
    >
      {/* Prize count - styled similar to Deck/Discard */}
      <div
        className={`
          text-xs font-semibold
          ${isCritical ? 'text-red-600' : isLow ? 'text-yellow-600' : 'text-gray-700'}
        `}
      >
        {displayCount}
      </div>
      <div className="text-xs text-gray-500">
        {isOpponent ? "Opponent's" : 'Your'} Prizes
      </div>
      {isCritical && (
        <div className="text-xs text-red-600 font-semibold mt-0.5">
          Game Over!
        </div>
      )}
    </div>
  );
};

export default PrizeCounter;

