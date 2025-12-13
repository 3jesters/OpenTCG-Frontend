/**
 * OpenTCG Frontend - Player Area Component
 * Displays player/opponent state (hand, bench, active Pokemon, deck/discard counts)
 */

import React from 'react';
import { PlayerState, OpponentState, MatchState } from '../../../domain/types/match.types';
import { GameCard } from '../GameCard';
import { Hand } from '../Hand';
import { RevealedHand } from '../RevealedHand';
import { CardSummary } from '../../../../../../types';

interface PlayerAreaProps {
  playerState?: PlayerState;
  opponentState?: OpponentState;
  cards?: Map<string, CardSummary>; // Optional map of cardId to card data
  isOpponent?: boolean;
  playerName?: string;
  matchState?: MatchState; // Current match state (needed to determine if revealed hand should be shown)
  onCardClick?: (cardId: string, instanceKey: string) => void; // instanceKey is unique identifier for this card instance
  onCardDoubleClick?: (cardId: string) => void; // Handler for double-click to show card details
  selectedCardInstance?: string | null; // Unique identifier for selected card instance
}

export const PlayerArea: React.FC<PlayerAreaProps> = ({
  playerState,
  opponentState,
  cards,
  isOpponent = false,
  playerName,
  matchState,
  onCardClick,
  onCardDoubleClick,
  selectedCardInstance,
}) => {
  const state = isOpponent ? opponentState : playerState;

  if (!state) {
    return (
      <div className="bg-gray-100 rounded-lg p-4 text-center text-gray-500">
        No player data available
      </div>
    );
  }

  const isPlayerState = !isOpponent && playerState;

  return (
    <div className={`space-y-4 ${isOpponent ? '' : 'mt-auto'}`}>
      {/* Player Name and Stats */}
      <div className="flex items-center justify-between bg-white rounded-lg p-3 shadow-sm">
        <div className="font-semibold text-lg text-gray-800">
          {playerName || (isOpponent ? 'Opponent' : 'You')}
        </div>
        <div className="flex gap-4 text-sm text-gray-600">
          <div>
            Deck: <span className="font-semibold">{state.deckCount}</span>
          </div>
          <div>
            Discard: <span className="font-semibold">{state.discardCount}</span>
          </div>
          <div>
            Prizes: <span className="font-semibold">{state.prizeCardsRemaining}</span>
          </div>
        </div>
      </div>

      {/* Hand */}
      <div className="bg-gray-50 rounded-lg p-3">
        <div className="text-xs font-semibold text-gray-600 mb-2">
          Hand ({isPlayerState ? playerState.hand.length : state.handCount})
        </div>
        {isPlayerState ? (
          <Hand
            cardIds={playerState.hand}
            cards={cards}
            isOpponent={isOpponent}
            onCardClick={(cardId, instanceKey) => onCardClick?.(cardId, instanceKey)}
            onCardDoubleClick={onCardDoubleClick}
            selectedCardInstance={selectedCardInstance}
          />
        ) : (
          <Hand
            cardIds={
              // Use revealedHand if available (during INITIAL_SETUP), otherwise create placeholders based on handCount
              opponentState?.revealedHand && opponentState.revealedHand.length > 0
                ? opponentState.revealedHand
                : Array.from({ length: opponentState?.handCount || 0 }, (_, i) => `opponent-hand-${i}`)
            }
            cards={cards}
            isOpponent={isOpponent}
            onCardDoubleClick={onCardDoubleClick}
          />
        )}
      </div>

      {/* Revealed Hand (only for opponent during INITIAL_SETUP) */}
      {isOpponent && opponentState && matchState && (
        <RevealedHand
          opponentState={opponentState}
          matchState={matchState}
          cards={cards}
          onCardDoubleClick={onCardDoubleClick}
        />
      )}

      {/* Active Pokemon */}
      <div className="bg-gray-50 rounded-lg p-3">
        <div className="text-xs font-semibold text-gray-600 mb-2">Active Pokemon</div>
        {state.activePokemon ? (() => {
          const activePokemon = state.activePokemon;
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
              `[PlayerArea] HP mismatch for active ${activePokemon.cardId}: ` +
              `Backend says ${activePokemon.maxHp} HP, but card data says ${cardHp} HP. ` +
              `Using card data (${cardHp} HP) as fallback.`
            );
          }
          
          const pokemonWithCorrectHp = {
            ...activePokemon,
            currentHp,
            maxHp,
          };
          
          return (
            <div className="flex justify-center">
              <div className="w-32 h-44">
                <GameCard
                  cardId={activePokemon.cardId}
                  card={card}
                  pokemon={pokemonWithCorrectHp}
                  isSelectable={!isOpponent && !!onCardClick}
                  onClick={() => {
                    const instanceKey = `active-${activePokemon.cardId}`;
                    onCardClick?.(activePokemon.cardId, instanceKey);
                  }}
                  onDoubleClick={() => onCardDoubleClick?.(activePokemon.cardId)}
                  isSelected={selectedCardInstance === `active-${activePokemon.cardId}`}
                />
              </div>
            </div>
          );
        })() : (
          <div className="text-center text-gray-400 py-8 text-sm">No active Pokemon</div>
        )}
      </div>

      {/* Bench */}
      <div className="bg-gray-50 rounded-lg p-3">
        <div className="text-xs font-semibold text-gray-600 mb-2">
          Bench ({state.bench?.length || 0}/5)
        </div>
        {state.bench && state.bench.length > 0 ? (
          <div className="flex gap-2 justify-center flex-wrap">
            {state.bench.map((pokemon) => {
              const instanceKey = `bench-${pokemon.instanceId}-${pokemon.cardId}`;
              const card = cards?.get(pokemon.cardId);
              
              // Use card's HP as fallback if backend HP seems incorrect
              const cardHp = card?.hp;
              const maxHp = cardHp && cardHp !== pokemon.maxHp ? cardHp : pokemon.maxHp;
              const currentHp = cardHp && cardHp !== pokemon.maxHp 
                ? Math.min(pokemon.currentHp, cardHp) 
                : pokemon.currentHp;
              
              // Log warning if HP mismatch detected (only in development)
              if (process.env.NODE_ENV === 'development' && cardHp && cardHp !== pokemon.maxHp) {
                console.warn(
                  `[PlayerArea] HP mismatch for bench ${pokemon.cardId}: ` +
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
                <div key={pokemon.instanceId} className="w-24 h-32">
                  <GameCard
                    cardId={pokemon.cardId}
                    card={card}
                    pokemon={pokemonWithCorrectHp}
                    isSelectable={!isOpponent && !!onCardClick}
                    onClick={() => onCardClick?.(pokemon.cardId, instanceKey)}
                    onDoubleClick={() => onCardDoubleClick?.(pokemon.cardId)}
                    isSelected={selectedCardInstance === instanceKey}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-4 text-sm">No Pokemon on bench</div>
        )}
      </div>
    </div>
  );
};

export default PlayerArea;

