/**
 * OpenTCG Frontend - Player Side Component
 * Displays player's game area (bottom half of mirror layout)
 */

import React from 'react';
import { PlayerState, PlayerActionType } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { Hand } from '../Hand';
import { AnimatedHand } from '../AnimatedHand';
import { DeckPile } from '../DeckPile';
import { DiscardPile } from '../DiscardPile';
import { GameCard } from '../GameCard';
import { PokemonPlaceholder } from '../PokemonPlaceholder';
import { PrizeCounter } from '../PrizeCounter';
import { ActionData } from '../../../../../../shared/types/common.types';

interface PlayerSideProps {
  playerState: PlayerState;
  cards?: Map<string, CardSummary>; // Map of cardId to card data
  selectedCardInstance?: string | null;
  highlightableTargets?: string[];
  availableActions?: string[]; // Available actions for the current turn
  onCardClick?: (cardId: string, instanceKey: string) => void;
  onCardDoubleClick?: (cardId: string) => void;
  onTargetClick?: (instanceKey: string) => void;
  onAction?: (actionType: string, actionData: ActionData) => void; // Handler for direct actions like ATTACK
  animatedHand?: string[]; // Optional animated hand for drawing animation
  isAnimatingHand?: boolean; // Whether hand is currently animating
  onDiscardPileClick?: () => void; // Handler for clicking discard pile
  onDiscardPileDoubleClick?: () => void; // Handler for double clicking discard pile
  arePrizesInitialized?: boolean; // Whether prizes have been set/initialized
}

/**
 * Component to display player's side
 * Layout (top to bottom):
 * 1. Active Pokemon (centered)
 * 2. Bench Pokemon (horizontal row)
 * 3. Hand (face up cards)
 * 4. Right side: Deck (top), Discard (bottom)
 */
export const PlayerSide: React.FC<PlayerSideProps> = ({
  playerState,
  cards,
  selectedCardInstance,
  highlightableTargets = [],
  availableActions = [],
  onCardClick,
  onCardDoubleClick,
  onTargetClick,
  onAction: _onAction,
  animatedHand,
  isAnimatingHand = false,
  onDiscardPileClick,
  onDiscardPileDoubleClick,
  arePrizesInitialized = true,
}) => {
  // Get top discard card if available
  // Note: We don't have access to the actual discard pile cards from playerState
  // This would need to come from match state if available
  const topDiscardCard: CardSummary | null = null;

  // Check if a target is highlightable
  const isTargetHighlightable = (instanceKey: string): boolean => {
    return highlightableTargets.includes(instanceKey);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      {/* Main content area */}
      <div className="flex-1 flex gap-4 overflow-visible">
        {/* Left side - Cards and Pokemon */}
        <div className="flex-1 flex flex-col gap-4 overflow-visible">
          {/* Active Pokemon - Fixed height to align with opponent */}
          <div className="flex-shrink-0 h-[140px] flex items-start justify-center">
            <div className="flex flex-col items-center">
              <div className="text-xs text-gray-600 mb-1 font-semibold">
                Your Active
              </div>
              <div className="flex justify-center">
              {playerState.activePokemon ? (() => {
                const activePokemon = playerState.activePokemon;
                const activeInstanceKey = `active-${activePokemon.cardId}`;
                // Check if this active Pokemon is highlightable (for SET_ACTIVE_POKEMON action)
                const isActiveHighlightable = isTargetHighlightable(activeInstanceKey) || isTargetHighlightable('ACTIVE_POSITION');
                const isActiveSelected = selectedCardInstance === activeInstanceKey;
                
                // Get card data to validate HP
                const card = cards?.get(activePokemon.cardId);
                // Use card's HP as fallback if backend HP seems incorrect
                const cardHp = card?.hp;
                const maxHp = cardHp && cardHp !== activePokemon.maxHp ? cardHp : activePokemon.maxHp;
                const currentHp = cardHp && cardHp !== activePokemon.maxHp 
                  ? Math.min(activePokemon.currentHp, cardHp) 
                  : activePokemon.currentHp;
                
                // Log warning if HP mismatch detected (only in development)
                if (process.env.NODE_ENV === 'development' && cardHp && cardHp !== activePokemon.maxHp) {
                  console.warn(
                    `[PlayerSide] HP mismatch for ${activePokemon.cardId}: ` +
                    `Backend says ${activePokemon.maxHp} HP, but card data says ${cardHp} HP. ` +
                    `Using card data (${cardHp} HP) as fallback.`
                  );
                }
                
                // Check if active Pokemon has available actions (ATTACK, RETREAT, USE_ABILITY)
                const hasActivePokemonActions = availableActions.some(action => 
                  action === PlayerActionType.ATTACK || 
                  action === PlayerActionType.RETREAT || 
                  action === PlayerActionType.USE_ABILITY
                );
                
                // Active Pokemon is clickable if it has actions available or is a target
                const isClickable = hasActivePokemonActions || (onTargetClick && isActiveHighlightable);

                return (
                  <div
                    className={`
                      w-24 h-32
                      ${isActiveHighlightable ? 'ring-4 ring-green-500 ring-opacity-75 rounded-lg' : ''}
                      ${isActiveSelected ? 'ring-4 ring-blue-500 ring-opacity-75 rounded-lg' : ''}
                      ${isClickable ? 'cursor-pointer hover:scale-105 transition-transform' : ''}
                    `}
                    onClick={() => {
                      // Priority 1: If this is the same card that's already selected, allow deselection
                      if (isActiveSelected && onCardClick) {
                        onCardClick(activePokemon.cardId, activeInstanceKey);
                        return;
                      }
                      
                      // Priority 2: If Pokemon is highlighted as a target, handle as target click
                      // This takes precedence over card selection when a card is already selected
                      if (onTargetClick && isActiveHighlightable) {
                        // Use the active instance key or ACTIVE_POSITION if that's what's highlighted
                        const targetKey = isTargetHighlightable(activeInstanceKey) ? activeInstanceKey : 'ACTIVE_POSITION';
                        onTargetClick(targetKey);
                        return;
                      }
                      
                      // Priority 3: If active Pokemon has actions available and no card is selected, treat it as a card selection
                      if (hasActivePokemonActions && onCardClick && !selectedCardInstance) {
                        onCardClick(activePokemon.cardId, activeInstanceKey);
                      }
                    }}
                  >
                    <GameCard
                      cardId={activePokemon.cardId}
                      card={card}
                      pokemon={{
                        ...activePokemon,
                        currentHp,
                        maxHp,
                      }}
                      isFaceDown={false}
                      isSelectable={!!onCardClick && (!isActiveHighlightable || isActiveSelected) && (!selectedCardInstance || isActiveSelected)}
                      isSelected={isActiveSelected}
                      isHighlightable={isActiveHighlightable}
                      onDoubleClick={activePokemon.cardId ? () => onCardDoubleClick?.(activePokemon.cardId) : undefined}
                    />
                    {/* Pokemon stats overlay */}
                    <div className="mt-1 text-xs text-center">
                      <div className="text-red-600 font-semibold">
                        HP: {currentHp}/{maxHp}
                      </div>
                      {activePokemon.statusEffect !== 'NONE' && (
                        <div className="text-orange-600 text-xs">
                          {activePokemon.statusEffect}
                        </div>
                      )}
                      {playerState.attachedEnergy && playerState.attachedEnergy.length > 0 && (
                        <div className="text-blue-600 text-xs">
                          Energy: {playerState.attachedEnergy.length}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })(              ) : (
                <PokemonPlaceholder
                  label="Active Pokemon"
                  size="medium"
                  isHighlightable={highlightableTargets.includes('ACTIVE_POSITION')}
                  onClick={() => {
                    if (onTargetClick && highlightableTargets.includes('ACTIVE_POSITION')) {
                      onTargetClick('ACTIVE_POSITION');
                    }
                  }}
                />
              )}
              </div>
            </div>
          </div>

          {/* Bench Pokemon - Fixed height to align with opponent */}
          <div className="flex-shrink-0 h-[140px] flex flex-col justify-start">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Your Bench ({playerState.bench?.length || 0}/5)
            </div>
            <div className="flex gap-2 flex-wrap justify-center">
              {/* Render existing bench Pokemon */}
              {playerState.bench?.map((pokemon) => {
                const card = cards?.get(pokemon.cardId);
                const instanceKey = `bench-${pokemon.instanceId}-${pokemon.cardId}`;
                const isHighlightable = isTargetHighlightable(instanceKey);
                const isSelected = selectedCardInstance === instanceKey;
                
                // Use card's HP as fallback if backend HP seems incorrect
                const cardHp = card?.hp;
                const maxHp = cardHp && cardHp !== pokemon.maxHp ? cardHp : pokemon.maxHp;
                const currentHp = cardHp && cardHp !== pokemon.maxHp 
                  ? Math.min(pokemon.currentHp, cardHp) 
                  : pokemon.currentHp;
                
                // Log warning if HP mismatch detected (only in development)
                if (process.env.NODE_ENV === 'development' && cardHp && cardHp !== pokemon.maxHp) {
                  console.warn(
                    `[PlayerSide] HP mismatch for bench ${pokemon.cardId}: ` +
                    `Backend says ${pokemon.maxHp} HP, but card data says ${cardHp} HP. ` +
                    `Using card data (${cardHp} HP) as fallback.`
                  );
                }
                
                const pokemonWithCorrectHp = {
                  ...pokemon,
                  currentHp,
                  maxHp,
                };
                
                return (
                  <div
                    key={instanceKey}
                    className={`
                      w-20 h-28
                      ${isHighlightable ? 'ring-4 ring-green-500 ring-opacity-75 rounded-lg' : ''}
                      ${isSelected ? 'ring-4 ring-blue-500 ring-opacity-75 rounded-lg' : ''}
                      ${onTargetClick && isHighlightable ? 'cursor-pointer hover:scale-105 transition-transform' : ''}
                    `}
                    onClick={() => {
                      // Priority 1: If this is the same card that's already selected, allow deselection
                      if (isSelected && onCardClick) {
                        onCardClick(pokemon.cardId, instanceKey);
                        return;
                      }
                      
                      // Priority 2: If Pokemon is highlighted as a target, handle as target click
                      // This prevents card selection when a card (energy, evolution, trainer) is already selected
                      if (onTargetClick && isHighlightable) {
                        onTargetClick(instanceKey);
                        return;
                      }
                      
                      // Priority 3: If not highlighted and card click is available, allow card selection
                      // (but only if no card is currently selected)
                      if (onCardClick && !selectedCardInstance) {
                        onCardClick(pokemon.cardId, instanceKey);
                      }
                    }}
                  >
                    <GameCard
                      cardId={pokemon.cardId}
                      card={card}
                      pokemon={pokemonWithCorrectHp}
                      isFaceDown={false}
                      isSelectable={!!onCardClick && (!isHighlightable || isSelected) && (!selectedCardInstance || isSelected)}
                      isSelected={isSelected}
                      isHighlightable={isHighlightable}
                      onDoubleClick={card ? () => onCardDoubleClick?.(pokemon.cardId) : undefined}
                    />
                    {/* Pokemon stats overlay */}
                    <div className="mt-1 text-xs text-center">
                      <div className="text-red-600 font-semibold">
                        HP: {currentHp}/{maxHp}
                      </div>
                      {pokemon.statusEffect !== 'NONE' && (
                        <div className="text-orange-600 text-xs">
                          {pokemon.statusEffect}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {/* Render empty bench slots */}
              {Array.from({ length: 5 - (playerState.bench?.length || 0) }).map((_, index) => {
                const benchIndex = (playerState.bench?.length || 0) + index;
                const benchPosition = `BENCH_${benchIndex}`;
                const isHighlightable = highlightableTargets.includes(benchPosition);
                return (
                  <PokemonPlaceholder
                    key={`bench-placeholder-${benchIndex}`}
                    label={`Slot ${benchIndex + 1}`}
                    size="small"
                    isHighlightable={isHighlightable}
                    onClick={() => {
                      if (onTargetClick && isHighlightable) {
                        onTargetClick(benchPosition);
                      }
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Hand (face up) - Flexible height with max constraint */}
          <div className="flex-1 min-h-0 max-h-[200px] overflow-visible relative z-10">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Your Hand ({isAnimatingHand && animatedHand ? animatedHand.length : playerState.handCount})
            </div>
            {isAnimatingHand && animatedHand ? (
              <AnimatedHand
                cardIds={animatedHand}
                cards={cards}
                onCardClick={onCardClick}
                onCardDoubleClick={onCardDoubleClick}
                selectedCardInstance={selectedCardInstance}
                isAnimating={true}
              />
            ) : (
              <Hand
                cardIds={playerState.hand}
                cards={cards}
                isOpponent={false}
                onCardClick={onCardClick}
                onCardDoubleClick={onCardDoubleClick}
                selectedCardInstance={selectedCardInstance}
              />
            )}
          </div>
        </div>

        {/* Right side - Prize Counter, Deck and Discard */}
        <div className="flex flex-col gap-4 items-center justify-start pt-8 min-w-[120px]">
          <PrizeCounter
            prizeCount={playerState.prizeCardsRemaining ?? 0}
            isOpponent={false}
            isInitialized={arePrizesInitialized}
          />
          <DeckPile
            deckCount={playerState.deckCount}
            isOpponent={false}
          />
          <DiscardPile
            discardCount={playerState.discardCount}
            topCard={topDiscardCard}
            isOpponent={false}
            onClick={onDiscardPileClick}
            onDoubleClick={onDiscardPileDoubleClick}
          />
        </div>
      </div>
    </div>
  );
};

export default PlayerSide;

