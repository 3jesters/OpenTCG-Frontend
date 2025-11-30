/**
 * OpenTCG Frontend - Coin Flip Component
 * UI for coin flip to determine first player
 */

import React, { useState } from 'react';
import { PlayerIdentifier } from '../../../domain/types/match.types';

interface CoinFlipProps {
  onResult: (firstPlayer: PlayerIdentifier) => void;
  isFlipping?: boolean;
  disabled?: boolean;
}

export const CoinFlip: React.FC<CoinFlipProps> = ({
  onResult,
  isFlipping = false,
  disabled = false,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [result, setResult] = useState<PlayerIdentifier | null>(null);

  const handleFlip = () => {
    if (disabled || isFlipping || isAnimating) return;

    setIsAnimating(true);
    
    // Simulate coin flip animation (1.5 seconds)
    setTimeout(() => {
      // Randomly determine winner (50/50 chance)
      const flipResult = Math.random() < 0.5 
        ? PlayerIdentifier.PLAYER1 
        : PlayerIdentifier.PLAYER2;
      
      setResult(flipResult);
      setIsAnimating(false);
      
      // Call callback with result
      setTimeout(() => {
        onResult(flipResult);
      }, 500); // Small delay to show result
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <h3 className="text-xl font-bold text-gray-800 mb-6">Coin Flip</h3>
      <p className="text-gray-600 mb-6 text-center">
        Flip the coin to determine who goes first
      </p>

      {/* Coin */}
      <div className="relative mb-6">
        <button
          onClick={handleFlip}
          disabled={disabled || isFlipping || isAnimating}
          className={`
            w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500
            shadow-lg hover:shadow-xl transition-all duration-300
            ${isAnimating ? 'animate-spin' : ''}
            ${disabled || isFlipping || isAnimating ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110 cursor-pointer'}
            flex items-center justify-center text-4xl
          `}
        >
          {isAnimating ? (
            <span className="animate-pulse">🪙</span>
          ) : result ? (
            <span className="text-2xl font-bold text-white">
              {result === PlayerIdentifier.PLAYER1 ? '1' : '2'}
            </span>
          ) : (
            <span>🪙</span>
          )}
        </button>
      </div>

      {/* Result Display */}
      {result && !isAnimating && (
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-800 mb-2">
            {result === PlayerIdentifier.PLAYER1 ? 'Player 1' : 'Player 2'} goes first!
          </p>
          <p className="text-sm text-gray-600">
            Starting match...
          </p>
        </div>
      )}

      {/* Instructions */}
      {!result && !isAnimating && (
        <button
          onClick={handleFlip}
          disabled={disabled || isFlipping || isAnimating}
          className={`
            px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg
            hover:bg-yellow-600 transition-colors
            ${disabled || isFlipping || isAnimating ? 'opacity-50 cursor-not-allowed' : ''}
          `}
        >
          Flip Coin
        </button>
      )}
    </div>
  );
};

export default CoinFlip;

