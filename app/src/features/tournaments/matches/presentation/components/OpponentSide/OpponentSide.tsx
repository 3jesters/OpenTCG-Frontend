/**
 * OpenTCG Frontend - Opponent Side Component
 * Displays opponent's game area (top half of mirror layout)
 */

import React from 'react';
import { OpponentState } from '../../../domain/types/match.types';
import { CardSummary } from '../../../../../../types';
import { Hand } from '../Hand';
import { DeckPile } from '../DeckPile';
import { DiscardPile } from '../DiscardPile';
import { GameCard } from '../GameCard';
import { PokemonPlaceholder } from '../PokemonPlaceholder';
import { PrizeCounter } from '../PrizeCounter';
import '../../../../../../styles/animations.css';

interface OpponentSideProps {
  opponentState: OpponentState;
  cards?: Map<string, CardSummary>; // Map of cardId to card data
  onCardDoubleClick?: (cardId: string) => void;
  animatedHand?: number[]; // Optional animated hand count for drawing animation (array of counts to animate)
  isAnimatingHand?: boolean; // Whether hand is currently animating
  arePrizesInitialized?: boolean; // Whether prizes have been set/initialized
  onDiscardPileClick?: () => void; // Handler for clicking opponent discard pile
  onDiscardPileDoubleClick?: () => void; // Handler for double clicking opponent discard pile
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
  arePrizesInitialized = true,
  onDiscardPileClick,
  onDiscardPileDoubleClick,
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
          {/* Hand (face down) - Flexible height with max constraint */}
          <div className="flex-1 min-h-0 max-h-[200px] overflow-visible">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Opponent Hand ({isAnimatingHand && animatedHand ? animatedHand.length : opponentState.handCount})
            </div>
            <Hand
              cardIds={
                // Use revealedHand if available (during INITIAL_SETUP), otherwise create placeholders based on handCount
                opponentState.revealedHand && opponentState.revealedHand.length > 0
                  ? opponentState.revealedHand
                  : Array.from({ length: opponentState.handCount }, (_, i) => `opponent-hand-${i}`)
              }
              cards={cards}
              isOpponent={true}
              onCardDoubleClick={onCardDoubleClick}
            />
          </div>

          {/* Bench Pokemon - Fixed height to align with player */}
          <div className="flex-shrink-0 h-[140px] flex flex-col justify-start">
            <div className="text-xs text-gray-600 mb-1 font-semibold">
              Opponent Bench ({opponentState.bench?.length || 0}/5)
            </div>
            <div className="flex gap-2 flex-wrap justify-center">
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
                
                // Log warning if HP mismatch detected (only in development)
                if (process.env.NODE_ENV === 'development' && cardHp && cardHp !== pokemon.maxHp) {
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

          {/* Active Pokemon - Fixed height to align with player */}
          <div className="flex-shrink-0 h-[140px] flex items-start justify-center">
            <div className="flex flex-col items-center">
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
                
                // Log warning if HP mismatch detected (only in development)
                if (process.env.NODE_ENV === 'development' && cardHp && cardHp !== activePokemon.maxHp) {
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
        </div>

        {/* Right side - Prize Counter, Deck and Discard */}
        <div className="flex flex-col gap-4 items-center justify-start pt-8 min-w-[120px]">
          <PrizeCounter
            prizeCount={opponentState.prizeCardsRemaining ?? 0}
            isOpponent={true}
            isInitialized={arePrizesInitialized}
          />
          <DeckPile
            deckCount={opponentState.deckCount}
            isOpponent={true}
          />
          <DiscardPile
            discardCount={opponentState.discardCount}
            topCard={topDiscardCard}
            isOpponent={true}
            onClick={onDiscardPileClick}
            onDoubleClick={onDiscardPileDoubleClick}
          />
        </div>
      </div>
    </div>
  );
};

export default OpponentSide;

