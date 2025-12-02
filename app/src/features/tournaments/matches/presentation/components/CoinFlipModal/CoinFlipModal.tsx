/**
 * OpenTCG Frontend - Coin Flip Modal
 * Modal for coin flip during attacks and status checks
 */

import React, { useState, useEffect } from 'react';
import { CoinFlipState } from '../../../domain/types/match.types';

interface CoinFlipModalProps {
  isOpen: boolean;
  coinFlipState: CoinFlipState | null;
  onFlip: () => void;
  onClose?: () => void;
  isFlipping?: boolean;
}

export const CoinFlipModal: React.FC<CoinFlipModalProps> = ({
  isOpen,
  coinFlipState,
  onFlip,
  onClose,
  isFlipping = false,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayResults, setDisplayResults] = useState<Array<{ result: 'heads' | 'tails'; index: number }>>([]);
  const [animationState, setAnimationState] = useState<'idle' | 'flipping' | 'landing' | 'landed'>('idle');
  const [currentResult, setCurrentResult] = useState<'heads' | 'tails' | null>(null);

  // Reset animation state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setIsAnimating(false);
      setDisplayResults([]);
      setAnimationState('idle');
      setCurrentResult(null);
    }
  }, [isOpen]);

  // Update display results when coinFlipState changes
  useEffect(() => {
    if (coinFlipState?.results && coinFlipState.results.length > 0) {
      const newResults = coinFlipState.results.map((r) => ({
        result: r.result,
        index: r.flipIndex,
      }));
      setDisplayResults(newResults);
      
      // Start landing animation for the first result
      const firstResult = newResults[0];
      if (firstResult && animationState === 'flipping') {
        setCurrentResult(firstResult.result);
        setAnimationState('landing');
        // After landing animation completes, show as landed
        setTimeout(() => {
          setAnimationState('landed');
          setIsAnimating(false);
        }, 1000);
      } else {
        setIsAnimating(false);
        setAnimationState('landed');
      }
    } else if (coinFlipState?.status === 'READY_TO_FLIP') {
      // Reset results when new flip is ready
      setDisplayResults([]);
      setIsAnimating(false);
      setAnimationState('idle');
      setCurrentResult(null);
    }
  }, [coinFlipState, animationState]);

  if (!isOpen || !coinFlipState) {
    return null;
  }

  const getContextMessage = (): string => {
    switch (coinFlipState.context) {
      case 'ATTACK':
        return 'Flip a coin for this attack';
      case 'STATUS_CHECK':
        return `Flip a coin to check if ${coinFlipState.statusEffect || 'status'} is removed`;
      case 'ABILITY':
        return 'Flip a coin for this ability';
      case 'TRAINER':
        return 'Flip a coin for this trainer card';
      default:
        return 'Flip a coin';
    }
  };

  const getCoinCountMessage = (): string => {
    const count = coinFlipState.configuration.fixedCount || 1;
    if (count === 1) {
      return 'Flip 1 coin';
    }
    return `Flip ${count} coin${count > 1 ? 's' : ''}`;
  };

  const handleFlipClick = () => {
    if (isFlipping || isAnimating) return;
    
    setIsAnimating(true);
    setAnimationState('flipping');
    setCurrentResult(null);
    // Animation will be handled by the server response
    onFlip();
  };

  const hasResults = displayResults.length > 0;
  const isReadyToFlip = (coinFlipState.status === 'READY_TO_FLIP' || coinFlipState.status === 'FLIP_RESULT') && !hasResults;
  const isCompleted = coinFlipState.status === 'COMPLETED' || (hasResults && coinFlipState.status === 'FLIP_RESULT');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">Coin Flip</h3>
          {/* Only show close button when coin flip is completed or not required */}
          {onClose && coinFlipState.status === 'COMPLETED' && !isFlipping && !isAnimating && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold"
              aria-label="Close"
            >
              ×
            </button>
          )}
        </div>

        <div className="text-center mb-6">
          <p className="text-gray-700 mb-2 font-semibold">{getContextMessage()}</p>
          <p className="text-gray-600 text-sm">{getCoinCountMessage()}</p>
        </div>

        {/* Coin Display */}
        <div className="flex flex-col items-center justify-center mb-6">
          {(isAnimating || isFlipping || animationState === 'flipping' || animationState === 'landing') ? (
            <div className="relative w-32 h-32 perspective-1000" style={{ perspective: '1000px' }}>
              {/* 3D Coin Container */}
              <div
                className={`
                  relative w-32 h-32
                  ${animationState === 'flipping' ? 'coin-flip-animation' : ''}
                  ${animationState === 'landing' && currentResult === 'heads' ? 'coin-land-heads' : ''}
                  ${animationState === 'landing' && currentResult === 'tails' ? 'coin-land-tails' : ''}
                `}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Coin Front (Heads) */}
                <div
                  className="absolute inset-0 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg flex items-center justify-center"
                  style={{
                    transform: 'rotateY(0deg) translateZ(4px)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <div className="text-center">
                    <span className="text-5xl block">🪙</span>
                    <span className="text-xs font-bold text-yellow-800 mt-1 block">H</span>
                  </div>
                </div>
                
                {/* Coin Back (Tails) */}
                <div
                  className="absolute inset-0 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg flex items-center justify-center"
                  style={{
                    transform: 'rotateY(180deg) translateZ(4px)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <div className="text-center">
                    <span className="text-5xl block" style={{ transform: 'scaleX(-1)' }}>🪙</span>
                    <span className="text-xs font-bold text-yellow-900 mt-1 block">T</span>
                  </div>
                </div>
              </div>
            </div>
          ) : hasResults ? (
            <div className="space-y-4 w-full">
              {displayResults.map((result, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-center gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  <div className="relative w-24 h-24" style={{ perspective: '500px' }}>
                    <div
                      className={`
                        absolute inset-0 rounded-full border-4 border-yellow-400 shadow-lg flex items-center justify-center
                        ${result.result === 'heads' 
                          ? 'bg-gradient-to-br from-yellow-300 to-yellow-500' 
                          : 'bg-gradient-to-br from-yellow-400 to-yellow-600'
                        }
                      `}
                      style={{
                        transform: result.result === 'tails' ? 'rotateY(180deg)' : 'rotateY(0deg)',
                        transformStyle: 'preserve-3d',
                        transition: 'transform 0.5s ease-out',
                      }}
                    >
                      <div className="text-center">
                        <span className="text-3xl block">
                          {result.result === 'heads' ? '🪙' : <span style={{ transform: 'scaleX(-1)' }}>🪙</span>}
                        </span>
                        <span className="text-xs font-bold text-yellow-800 mt-1 block">
                          {result.result === 'heads' ? 'H' : 'T'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-gray-800">
                      {result.result === 'heads' ? 'Heads' : 'Tails'}
                    </p>
                    <p className="text-sm text-gray-600">
                      Flip {result.index + 1}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="relative w-32 h-32">
              <div className="absolute inset-0 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg flex items-center justify-center">
                <div className="text-center">
                  <span className="text-5xl block">🪙</span>
                  <span className="text-xs font-bold text-yellow-800 mt-1 block">H</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        {isReadyToFlip && !isFlipping && !isAnimating && (
          <div className="text-center">
            <button
              onClick={handleFlipClick}
              disabled={isFlipping || isAnimating}
              className="px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Flip Coin{coinFlipState.configuration.fixedCount && coinFlipState.configuration.fixedCount > 1 ? 's' : ''}
            </button>
          </div>
        )}

        {/* Loading State */}
        {(isFlipping || isAnimating) && !hasResults && (
          <div className="text-center">
            <p className="text-gray-600">Flipping coin...</p>
          </div>
        )}

        {/* Results State */}
        {isCompleted && (
          <div className="text-center">
            <p className="text-gray-600 text-sm">Coin flip completed</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CoinFlipModal;

