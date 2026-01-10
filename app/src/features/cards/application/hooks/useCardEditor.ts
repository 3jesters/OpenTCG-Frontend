/**
 * OpenTCG Frontend - Card Editor Hooks
 * Custom hooks for card editor operations
 */

import { useMutation, useQuery, UseQueryResult } from '@tanstack/react-query';
import { cardEditorApi } from '../../infrastructure/api/cardEditorApi';
import { getAllLoadedCards, getCardById } from '../../infrastructure/api/cardsApi';
import {
  CreateCardRequest,
  CardEditorResponse,
  ValidPokemon,
  CardStrengthResponse,
} from '../../domain/types/cardEditor.types';
import { CardDetail } from '../../../../types';

/**
 * Hook to create a new card using the card editor
 */
export const useCreateCard = () => {
  return useMutation<CardEditorResponse, Error, CreateCardRequest>({
    mutationFn: (cardData: CreateCardRequest) => cardEditorApi.create(cardData),
  });
};

/**
 * Hook to get list of valid Pokemon (name and number pairs) from existing cards
 * This extracts unique Pokemon from both loaded cards and available sets (preview)
 */
export const useValidPokemon = (): UseQueryResult<ValidPokemon[], Error> => {
  return useQuery<ValidPokemon[], Error>({
    queryKey: ['cards', 'valid-pokemon'],
    queryFn: async () => {
      const validPokemonMap = new Map<string, ValidPokemon>();

      // 1. Fetch Pokemon from loaded cards (in memory)
      try {
        const loadedResponse = await getAllLoadedCards(500); // API max limit is 500
        
        // Filter to Pokemon cards and get unique names
        const pokemonCards = loadedResponse.results.filter(
          (card) => card.cardType === 'POKEMON' && card.name
        );
        
        // Get unique card names (use first cardId for each name)
        const cardIdMap = new Map<string, string>();
        pokemonCards.forEach((card) => {
          if (!cardIdMap.has(card.name)) {
            cardIdMap.set(card.name, card.cardId);
          }
        });

        // Fetch details for each unique card (in parallel, limit to 100 to avoid too many requests)
        const cardIds = Array.from(cardIdMap.values()).slice(0, 100);
        const detailPromises = cardIds.map((cardId) =>
          getCardById(cardId)
            .then((detail: CardDetail) => {
              if (detail.pokemonNumber && detail.name) {
                return {
                  name: detail.name,
                  pokemonNumber: detail.pokemonNumber,
                } as ValidPokemon;
              }
              return null;
            })
            .catch(() => null) // Ignore errors for individual cards
        );

        const loadedDetails = await Promise.all(detailPromises);
        loadedDetails.forEach((pokemon) => {
          if (pokemon) {
            const key = `${pokemon.name}-${pokemon.pokemonNumber}`;
            if (!validPokemonMap.has(key)) {
              validPokemonMap.set(key, pokemon);
            }
          }
        });
      } catch (error) {
        // If loaded cards fetch fails, continue with available sets
        console.warn('Failed to fetch loaded cards:', error);
      }

      // Note: We don't fetch Pokemon from preview sets here because CardSummary
      // doesn't include pokemonNumber. Instead, the CardEditor component has a
      // fallback that adds the loaded card's Pokemon to the dropdown if it's not
      // already in the validPokemon list.

      // Convert to array and sort by name
      return Array.from(validPokemonMap.values()).sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    },
    staleTime: 1000 * 60 * 60, // Cache for 1 hour
  });
};

/**
 * Hook to get card strength calculation
 */
export const useCardStrength = (
  cardId: string | null
): UseQueryResult<CardStrengthResponse, Error> => {
  return useQuery<CardStrengthResponse, Error>({
    queryKey: ['cards', 'strength', cardId],
    queryFn: () => cardEditorApi.getStrength(cardId!),
    enabled: !!cardId,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};

