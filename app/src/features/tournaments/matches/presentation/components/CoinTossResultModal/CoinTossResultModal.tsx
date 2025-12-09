/**
 * OpenTCG Frontend - Coin Toss Result Modal
 * Modal to display the coin toss result that determines who goes first
 */

import React, { useEffect, useState } from 'react';
import { PlayerIdentifier } from '../../../domain/types/match.types';

interface CoinTossResultModalProps {
  isOpen: boolean;
  coinTossResult: PlayerIdentifier | null;
  firstPlayer: PlayerIdentifier | null;
  currentPlayer: PlayerIdentifier | null;
  myPlayerIdentifier?: PlayerIdentifier | null; // The current user's player identifier
  myUsername?: string | null; // The current user's username
  opponentUsername?: string | null; // The opponent's username (optional)
  onClose?: () => void;
}

export const CoinTossResultModal: React.FC<CoinTossResultModalProps> = ({
  isOpen,
  coinTossResult,
  firstPlayer: _firstPlayer,
  currentPlayer: _currentPlayer,
  myPlayerIdentifier,
  myUsername,
  opponentUsername,
  onClose,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showResult, setShowResult] = useState(false);

  // Reset animation state when modal opens
  useEffect(() => {
    if (isOpen && coinTossResult) {
      setIsAnimating(true);
      setShowResult(false);
      
      // Show coin animation for 1.5 seconds
      const animationTimer = setTimeout(() => {
        setIsAnimating(false);
        setShowResult(true);
      }, 1500);

      return () => clearTimeout(animationTimer);
    }
    return undefined;
  }, [isOpen, coinTossResult]);

  // Auto-close after showing result for 3 seconds
  useEffect(() => {
    if (isOpen && showResult && coinTossResult) {
      const closeTimer = setTimeout(() => {
        if (onClose) {
          onClose();
        }
      }, 3000);

      return () => clearTimeout(closeTimer);
    }
    return undefined;
  }, [isOpen, showResult, coinTossResult, onClose]);

  if (!isOpen || !coinTossResult) {
    return null;
  }

  // Determine the winner's username
  // Check if the current user is the one who goes first
  const isMyTurn = myPlayerIdentifier && coinTossResult === myPlayerIdentifier;
  const winnerUsername = isMyTurn 
    ? (myUsername || 'You')
    : (opponentUsername || 'Opponent');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full mx-4 relative">
        {/* Close Button - Only show when result is displayed */}
        {showResult && onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold transition-colors"
            aria-label="Close"
          >
            ×
          </button>
        )}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Coin Toss</h2>
          
          {/* Coin Animation */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              {isAnimating ? (
                <div className="w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg flex items-center justify-center animate-spin">
                  <span className="text-6xl">🪙</span>
                </div>
              ) : showResult ? (
                <div className="w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg flex items-center justify-center">
                  <span className="text-5xl font-bold text-white">
                    {coinTossResult === PlayerIdentifier.PLAYER1 ? '1' : '2'}
                  </span>
                </div>
              ) : (
                <div className="w-32 h-32 rounded-full border-4 border-yellow-400 bg-gradient-to-br from-yellow-300 to-yellow-500 shadow-lg flex items-center justify-center">
                  <span className="text-6xl">🪙</span>
                </div>
              )}
            </div>
          </div>

          {/* Result Text */}
          {showResult && (
            <div className="space-y-4">
              <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                <p className="text-xl font-semibold text-blue-800 mb-2">
                  {winnerUsername} goes first!
                </p>
                {isMyTurn && (
                  <p className="text-sm text-blue-600 font-medium">
                    You will take the first turn
                  </p>
                )}
                {!isMyTurn && myPlayerIdentifier && (
                  <p className="text-sm text-blue-600 font-medium">
                    Your opponent will take the first turn
                  </p>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                The match will begin shortly...
              </p>
              
              {/* Continue Button */}
              {onClose && (
                <button
                  onClick={onClose}
                  className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                >
                  Continue
                </button>
              )}
            </div>
          )}

          {/* Loading State */}
          {isAnimating && (
            <div className="mt-4">
              <p className="text-gray-600 animate-pulse">Flipping coin...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoinTossResultModal;

