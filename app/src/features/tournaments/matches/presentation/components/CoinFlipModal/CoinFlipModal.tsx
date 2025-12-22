/**
 * OpenTCG Frontend - Coin Flip Modal
 * Modal for coin flip during attacks and status checks
 * Supports approval flow where both players must approve before coin flip is generated
 */

import React, { useState, useEffect, useRef } from 'react';
import { CoinFlipState, PlayerIdentifier, StatusEffect } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';

interface CoinFlipModalProps {
  isOpen: boolean;
  coinFlipState: CoinFlipState | null;
  onFlip: () => void;
  onClose?: () => void;
  isFlipping?: boolean;
  myPlayerIdentifier?: PlayerIdentifier | null; // Current player's identifier (PLAYER1 or PLAYER2)
  playerCards?: Map<string, CardSummary>; // Card data to get Pokemon names
  opponentCards?: Map<string, CardSummary>; // Opponent card data
  playerState?: { activePokemon?: { instanceId: string; cardId: string } | null }; // Player state to find Pokemon
  opponentState?: { activePokemon?: { instanceId: string; cardId: string } | null }; // Opponent state to find Pokemon
}

export const CoinFlipModal: React.FC<CoinFlipModalProps> = ({
  isOpen,
  coinFlipState,
  onFlip,
  onClose,
  isFlipping = false,
  myPlayerIdentifier = null,
  playerCards,
  opponentCards,
  playerState,
  opponentState,
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayResults, setDisplayResults] = useState<Array<{ result: 'heads' | 'tails'; index: number }>>([]);
  const [animationState, setAnimationState] = useState<'idle' | 'flipping' | 'landing' | 'landed'>('idle');
  const [currentResult, setCurrentResult] = useState<'heads' | 'tails' | null>(null);
  const displayedResultsRef = useRef<Set<number>>(new Set()); // Track which results have been displayed

  // Reset animation state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setIsAnimating(false);
      setDisplayResults([]);
      setAnimationState('idle');
      setCurrentResult(null);
      displayedResultsRef.current.clear();
    }
  }, [isOpen]);

  // Sequential display of coin flip results
  useEffect(() => {
    if (!coinFlipState) return;

    let isCancelled = false;

    if (coinFlipState.results && coinFlipState.results.length > 0) {
      const newResults = coinFlipState.results.map((r) => ({
        result: r.result,
        index: r.flipIndex,
      }));

      // Check which results haven't been displayed yet
      const undisplayedResults = newResults.filter(
        (r) => !displayedResultsRef.current.has(r.index)
      );

      // If we have multiple results and some haven't been displayed, show sequentially
      if (undisplayedResults.length > 0) {
        const displaySequentially = async () => {
          for (let i = 0; i < undisplayedResults.length; i++) {
            if (isCancelled) return;
            
            const result = undisplayedResults[i];
            if (!result) continue; // Skip if result is undefined (shouldn't happen, but TypeScript safety)
            
            // Mark as displayed
            displayedResultsRef.current.add(result.index);
            
            if (isCancelled) return;
            setCurrentResult(result.result);
            setAnimationState('flipping');
            setIsAnimating(true);
            
            // Wait for flip animation
            await new Promise((resolve) => setTimeout(resolve, 800));
            if (isCancelled) return;
            
            setAnimationState('landing');
            
            // Wait for landing animation
            await new Promise((resolve) => setTimeout(resolve, 1000));
            if (isCancelled) return;
            
            setAnimationState('landed');
            
            // Add this result to display
            setDisplayResults((prev) => {
              const exists = prev.some((r) => r.index === result.index);
              if (exists) return prev;
              return [...prev, result];
            });
            
            // Wait before next flip (except for last one)
            if (i < undisplayedResults.length - 1) {
              await new Promise((resolve) => setTimeout(resolve, 500));
            }
          }
          
          if (!isCancelled) {
            setIsAnimating(false);
          }
        };
        
        displaySequentially();
      } else {
        // All results already displayed, just update the display
        setDisplayResults(newResults);
        setIsAnimating(false);
        setAnimationState('landed');
      }
    } else if (coinFlipState.status === 'READY_TO_FLIP') {
      // Reset results when new flip is ready
      setDisplayResults([]);
      setIsAnimating(false);
      setAnimationState('idle');
      setCurrentResult(null);
      displayedResultsRef.current.clear();
    }

    return () => {
      isCancelled = true;
    };
  }, [coinFlipState]);


  if (!isOpen || !coinFlipState) {
    return null;
  }

  // Get Pokemon name from instanceId
  const getPokemonName = (instanceId?: string, cardId?: string): string => {
    if (!instanceId && !cardId) return 'Pokemon';
    
    // Try to find Pokemon by instanceId in player or opponent state
    let foundCardId = cardId;
    
    if (instanceId) {
      // Check player's active Pokemon
      if (playerState?.activePokemon?.instanceId === instanceId) {
        foundCardId = playerState.activePokemon.cardId;
      }
      // Check opponent's active Pokemon
      if (opponentState?.activePokemon?.instanceId === instanceId) {
        foundCardId = opponentState.activePokemon.cardId;
      }
    }
    
    if (foundCardId) {
      const card = playerCards?.get(foundCardId) || opponentCards?.get(foundCardId);
      if (card?.name) {
        return card.name;
      }
    }
    
    return 'Pokemon';
  };

  const getContextMessage = (): string => {
    switch (coinFlipState.context) {
      case 'ATTACK':
        if (coinFlipState.configuration.fixedCount) {
          return `Flip ${coinFlipState.configuration.fixedCount} coin(s) for this attack`;
        } else if (coinFlipState.configuration.countType === 'UNTIL_TAILS') {
          return 'Flip coins until tails appears';
        } else {
          return 'Flip a coin for this attack';
        }
      case 'STATUS_CHECK':
        const pokemonName = getPokemonName(coinFlipState.pokemonInstanceId);
        if (coinFlipState.statusEffect === StatusEffect.ASLEEP) {
          return `Flip a coin to see if ${pokemonName} wakes up.`;
        } else if (coinFlipState.statusEffect === StatusEffect.CONFUSED) {
          return `${pokemonName} is confused! Flip a coin to see if the attack succeeds.`;
        } else {
          return `Flip a coin to check if ${pokemonName}'s ${coinFlipState.statusEffect || 'status'} is removed`;
        }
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

  // Get approval status
  const isPlayer1 = myPlayerIdentifier === PlayerIdentifier.PLAYER1;
  const hasApproved = isPlayer1
    ? coinFlipState.player1HasApproved ?? false
    : coinFlipState.player2HasApproved ?? false;
  const opponentHasApproved = isPlayer1
    ? coinFlipState.player2HasApproved ?? false
    : coinFlipState.player1HasApproved ?? false;
  
  // Check if approval is needed (no results yet and status is READY_TO_FLIP)
  const needsApproval = coinFlipState.status === 'READY_TO_FLIP' && coinFlipState.results.length === 0;
  const canApprove = needsApproval && !hasApproved;

  const handleFlipClick = () => {
    if (isFlipping || isAnimating) return;
    
    setIsAnimating(true);
    setAnimationState('flipping');
    setCurrentResult(null);
    // Animation will be handled by the server response
    onFlip();
  };

  const hasResults = displayResults.length > 0;
  // isReadyToFlip: Show approval button when status is READY_TO_FLIP with no results
  // FLIP_RESULT status is kept for backward compatibility but approval flow only uses READY_TO_FLIP
  const isReadyToFlip = coinFlipState.status === 'READY_TO_FLIP' && !hasResults;
  const isCompleted = coinFlipState.status === 'COMPLETED' || (hasResults && coinFlipState.status === 'FLIP_RESULT');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">
            {coinFlipState.context === 'STATUS_CHECK' && coinFlipState.statusEffect === StatusEffect.ASLEEP
              ? 'Pokemon is Asleep'
              : coinFlipState.context === 'STATUS_CHECK' && coinFlipState.statusEffect === StatusEffect.CONFUSED
              ? 'Confusion Check'
              : 'Coin Flip'}
          </h3>
          {/* Show close button when results are available (for non-STATUS_CHECK) or when completed */}
          {onClose && 
           coinFlipState.results.length > 0 && 
           !isFlipping && 
           !isAnimating &&
           coinFlipState.context !== 'STATUS_CHECK' && (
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

        {/* Approval Status */}
        {needsApproval && (
          <div className="mb-4 text-center">
            {hasApproved ? (
              <p className="text-green-600 font-semibold">✓ You have approved</p>
            ) : (
              <p className="text-gray-600">Waiting for your approval...</p>
            )}
            {opponentHasApproved && (
              <p className="text-blue-600 text-sm mt-1">Opponent has approved</p>
            )}
          </div>
        )}

        {/* Action Button */}
        {isReadyToFlip && !isFlipping && !isAnimating && canApprove && (
          <div className="text-center">
            <button
              onClick={handleFlipClick}
              disabled={isFlipping || isAnimating}
              className="px-6 py-3 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {needsApproval ? 'Approve Coin Flip' : `Flip Coin${coinFlipState.configuration.fixedCount && coinFlipState.configuration.fixedCount > 1 ? 's' : ''}`}
            </button>
          </div>
        )}

        {/* Loading State */}
        {(isFlipping || isAnimating) && !hasResults && (
          <div className="text-center">
            <p className="text-gray-600">Flipping coin...</p>
          </div>
        )}

        {/* Results State with Status Check Messages */}
        {isCompleted && coinFlipState.context === 'STATUS_CHECK' && (
          <div className="text-center">
            {coinFlipState.results.length > 0 && (() => {
              const result = coinFlipState.results[0];
              if (!result) {
                return <p className="text-gray-600 text-sm">Coin flip completed</p>;
              }
              const pokemonName = getPokemonName(coinFlipState.pokemonInstanceId);
              
              if (coinFlipState.statusEffect === StatusEffect.ASLEEP) {
                if (result.result === 'heads') {
                  return (
                    <div>
                      <p className="text-green-600 font-semibold mb-2">{pokemonName} woke up!</p>
                      <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Continue
                      </button>
                    </div>
                  );
                } else {
                  return (
                    <div>
                      <p className="text-gray-600 font-semibold mb-2">{pokemonName} is still asleep.</p>
                      <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Continue
                      </button>
                    </div>
                  );
                }
              } else if (coinFlipState.statusEffect === StatusEffect.CONFUSED) {
                if (result.result === 'heads') {
                  return (
                    <div>
                      <p className="text-green-600 font-semibold mb-2">Success! {pokemonName} attacks normally.</p>
                      <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Continue
                      </button>
                    </div>
                  );
                } else {
                  return (
                    <div>
                      <p className="text-red-600 font-semibold mb-2">
                        Attack failed! {pokemonName} takes 30 self-damage and cannot attack this turn.
                      </p>
                      <button
                        onClick={onClose}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Continue
                      </button>
                    </div>
                  );
                }
              }
              return <p className="text-gray-600 text-sm">Coin flip completed</p>;
            })()}
          </div>
        )}
        
        {/* Results State for non-STATUS_CHECK - Show button when results are available */}
        {coinFlipState.results.length > 0 && coinFlipState.context !== 'STATUS_CHECK' && (
          <div className="text-center mt-4">
            <p className="text-gray-600 text-sm mb-4">Coin flip completed</p>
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
      </div>
    </div>
  );
};

export default CoinFlipModal;

