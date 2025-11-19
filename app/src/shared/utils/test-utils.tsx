/**
 * OpenTCG Frontend - Test Utilities
 * Custom render function and test helpers
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions, RenderResult } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CardType, PokemonType, Rarity, EvolutionStage, EnergyType } from '../../types';
import type { CardSummary, CardDetail, CardSet } from '../../types';

/**
 * Create a test query client with disabled features for testing
 */
export const createTestQueryClient = (): QueryClient => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
};

/**
 * All providers wrapper for tests
 */
interface AllProvidersProps {
  children: React.ReactNode;
}

export const AllProviders: React.FC<AllProvidersProps> = ({ children }) => {
  const queryClient = createTestQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );
};

/**
 * Custom render function with providers
 */
export const renderWithProviders = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
): RenderResult => {
  return render(ui, { wrapper: AllProviders, ...options });
};

/**
 * Mock card data factory
 */
export const createMockCard = (overrides?: Partial<CardSummary>): CardSummary => {
  return {
    cardId: 'pokemon-base-set-v1.0-pikachu-25',
    instanceId: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Pikachu',
    cardNumber: '25',
    setName: 'Base Set',
    cardType: CardType.POKEMON,
    pokemonType: PokemonType.LIGHTNING,
    rarity: Rarity.COMMON,
    hp: 60,
    imageUrl: 'https://example.com/pikachu.png',
    ...overrides,
  };
};

/**
 * Mock card detail factory
 */
export const createMockCardDetail = (overrides?: Partial<CardDetail>): CardDetail => {
  return {
    ...createMockCard(),
    stage: EvolutionStage.BASIC,
    artist: 'Ken Sugimori',
    description: 'It raises its tail to check its surroundings.',
    attacks: [
      {
        name: 'Thunder Shock',
        energyCost: [EnergyType.LIGHTNING],
        damage: '10',
      },
    ],
    retreatCost: 1,
    ...overrides,
  };
};

/**
 * Mock card set factory
 */
export const createMockCardSet = (overrides?: Partial<CardSet>): CardSet => {
  return {
    author: 'pokemon',
    setName: 'Base Set',
    setIdentifier: 'base-set',
    version: '1.0',
    totalCards: 102,
    official: true,
    dateReleased: '1999-01-09',
    description: 'The original Pokemon Trading Card Game set.',
    ...overrides,
  };
};

/**
 * Mock API error
 */
export const createMockApiError = (statusCode: number = 500, message: string = 'Error') => {
  return {
    statusCode,
    message,
    error: 'ApiError',
  };
};

// Re-export everything from @testing-library/react
export * from '@testing-library/react';

// Re-export userEvent
export { default as userEvent } from '@testing-library/user-event';

