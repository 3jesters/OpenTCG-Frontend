/**
 * OpenTCG Frontend - Opponent Side Component
 * Displays opponent's game area (top half of mirror layout)
 */

import React from 'react';
import { OpponentState } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { Hand } from '../Hand';
import { AnimatedHand } from '../AnimatedHand';
import { DeckPile } from '../DeckPile';
import { DiscardPile } from '../DiscardPile';
import { GameCard } from '../GameCard';
import { PokemonPlaceholder } from '../PokemonPlaceholder';
import '../../../../../../styles/animations.css';

interface OpponentSideProps {
  opponentState: OpponentState;
  cards?: Map<string, CardSummary>; // Map of cardId to card data
  onCardDoubleClick?: (cardId: string) => void;
  animatedHand?: number[]; // Optional animated hand count for drawing animation (array of counts to animate)
  isAnimatingHand?: boolean; // Whether hand is currently animating
}

/**
 * Component to display opponent's side
 * Layout (top to bottom):
 * 1. Hand (face down cards)
 * 2. Bench Pokemon (horizontal row)
 * 3. Active Pokemon (centered)
 * 4. Right side: Deck (top), Discard (bottom)
 */
export const OpponentSide: React.FC<OpponentSideProps> = ({
  opponentState,
  cards,
  onCardDoubleClick,
  animatedHand,
  isAnimatingHand = false,
}) => {
  // Get top discard card if available
  // Note: We don't have access to the actual discard pile cards from opponentState
  // This would need to come from match state if available
  const topDiscardCard: CardSummary | null = null;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-gray-100 p-4">
      {/* Main content area */}
      <div className="flex-1 flex gap-4">
        {/* Left side - Cards and Pokemon */}
        <div className="flex-1 flex flex-col gap-4">
          {/* Hand (face down) */}
          <div className="flex-shrink-0">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Opponent Hand ({isAnimatingHand && animatedHand ? animatedHand.length : opponentState.handCount})
            </div>
            {opponentState.revealedHand && opponentState.revealedHand.length > 0 ? (
              <Hand
                cardIds={opponentState.revealedHand}
                cards={cards}
                isOpponent={true}
                onCardDoubleClick={onCardDoubleClick}
              />
            ) : (
              <div className="flex gap-2 items-center mt-2">
                {Array.from({ 
                  length: Math.min(
                    isAnimatingHand && animatedHand ? animatedHand.length : opponentState.handCount, 
                    7
                  ) 
                }).map((_, index) => (
                  <div 
                    key={index} 
                    className={`w-16 h-24 ${
                      isAnimatingHand && animatedHand && index < animatedHand.length
                        ? 'card-draw'
                        : ''
                    }`}
                    style={{
                      animationDelay: isAnimatingHand && animatedHand && index < animatedHand.length
                        ? `${index * 150}ms`
                        : '0ms',
                      animationFillMode: isAnimatingHand && animatedHand && index < animatedHand.length
                        ? 'forwards'
                        : 'none',
                    }}
                  >
                    <GameCard
                      cardId=""
                      isFaceDown
                    />
                  </div>
                ))}
                {(isAnimatingHand && animatedHand ? animatedHand.length : opponentState.handCount) > 7 && (
                  <div className="text-xs text-gray-500 ml-2">
                    +{(isAnimatingHand && animatedHand ? animatedHand.length : opponentState.handCount) - 7} more
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bench Pokemon */}
          <div className="flex-shrink-0">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Opponent Bench ({opponentState.bench?.length || 0}/5)
            </div>
            <div className="flex gap-2 flex-wrap">
              {/* Render existing bench Pokemon */}
              {opponentState.bench?.map((pokemon) => {
                const card = cards?.get(pokemon.cardId);
                const instanceKey = `opponent-bench-${pokemon.instanceId}-${pokemon.cardId}`;
                
                // Use card's HP as fallback if backend HP seems incorrect
                const cardHp = card?.hp;
                const maxHp = cardHp && cardHp !== pokemon.maxHp ? cardHp : pokemon.maxHp;
                const currentHp = cardHp && cardHp !== pokemon.maxHp 
                  ? Math.min(pokemon.currentHp, cardHp) 
                  : pokemon.currentHp;
                
                // Log warning if HP mismatch detected
                if (cardHp && cardHp !== pokemon.maxHp) {
                  console.warn(
                    `[OpponentSide] HP mismatch for bench ${pokemon.cardId}: ` +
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
                    className="w-20 h-28"
                  >
                    <GameCard
                      cardId={pokemon.cardId}
                      card={card}
                      pokemon={pokemonWithCorrectHp}
                      isFaceDown={false}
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
              {Array.from({ length: 5 - (opponentState.bench?.length || 0) }).map((_, index) => {
                const benchIndex = (opponentState.bench?.length || 0) + index;
                return (
                  <PokemonPlaceholder
                    key={`opponent-bench-placeholder-${benchIndex}`}
                    label={`Slot ${benchIndex + 1}`}
                    size="small"
                  />
                );
              })}
            </div>
          </div>

          {/* Active Pokemon */}
          <div className="flex-shrink-0">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Opponent Active
            </div>
            <div className="flex justify-center">
              {opponentState.activePokemon ? (() => {
                const activePokemon = opponentState.activePokemon;
                const card = cards?.get(activePokemon.cardId);
                // Use card's HP as fallback if backend HP seems incorrect
                const cardHp = card?.hp;
                const maxHp = cardHp && cardHp !== activePokemon.maxHp ? cardHp : activePokemon.maxHp;
                const currentHp = cardHp && cardHp !== activePokemon.maxHp 
                  ? Math.min(activePokemon.currentHp, cardHp) 
                  : activePokemon.currentHp;
                
                // Log warning if HP mismatch detected
                if (cardHp && cardHp !== activePokemon.maxHp) {
                  console.warn(
                    `[OpponentSide] HP mismatch for ${activePokemon.cardId}: ` +
                    `Backend says ${activePokemon.maxHp} HP, but card data says ${cardHp} HP. ` +
                    `Using card data (${cardHp} HP) as fallback.`
                  );
                }
                
                return (
                  <div className="w-24 h-32">
                    <GameCard
                      cardId={activePokemon.cardId}
                      card={card}
                      pokemon={{
                        ...activePokemon,
                        currentHp,
                        maxHp,
                      }}
                      isFaceDown={false}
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
                      {opponentState.attachedEnergy && opponentState.attachedEnergy.length > 0 && (
                        <div className="text-blue-600 text-xs">
                          Energy: {opponentState.attachedEnergy.length}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })() : (
                <PokemonPlaceholder
                  label="Active Pokemon"
                  size="medium"
                />
              )}
            </div>
          </div>
        </div>

        {/* Right side - Deck and Discard */}
        <div className="flex flex-col gap-4 items-center justify-start pt-8">
          <DeckPile
            deckCount={opponentState.deckCount}
            isOpponent={true}
          />
          <DiscardPile
            discardCount={opponentState.discardCount}
            topCard={topDiscardCard}
            isOpponent={true}
          />
        </div>
      </div>
    </div>
  );
};

export default OpponentSide;

