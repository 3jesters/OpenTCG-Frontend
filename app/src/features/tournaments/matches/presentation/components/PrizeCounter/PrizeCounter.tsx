/**
 * OpenTCG Frontend - Prize Counter Component
 * Displays remaining prize cards for a player
 */

import React from 'react';

interface PrizeCounterProps {
  prizeCount: number | null | undefined;
  isOpponent?: boolean;
  maxPrizes?: number;
  isInitialized?: boolean; // Whether prizes have been set/initialized
}

/**
 * Component to display prize card count
 * Shows remaining prizes out of maximum (default 6)
 * If prizes are not initialized, shows only the count without labels
 */
export const PrizeCounter: React.FC<PrizeCounterProps> = ({
  prizeCount,
  isOpponent = false,
  isInitialized = true,
}) => {
  // If prizes are not initialized, don't render anything
  if (!isInitialized || prizeCount === null || prizeCount === undefined) {
    return null;
  }

  const displayCount = prizeCount;
  const isLow = displayCount <= 2;
  const isCritical = displayCount === 0;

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

