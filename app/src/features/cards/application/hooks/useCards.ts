/**
 * OpenTCG Frontend - Card Data Hooks
 * Custom hooks for fetching card data with React Query
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { searchCards, getCardById, getCardsBySet } from '../../infrastructure/api';
import {
  SearchFilters,
  SearchCardsResponse,
  CardDetail,
  GetCardsResponse,
} from '../../../../types';

/**
 * Hook to search cards with filters
 */
export const useSearchCards = (
  filters: SearchFilters
): UseQueryResult<SearchCardsResponse, Error> => {
  return useQuery({
    queryKey: ['cards', 'search', filters],
    queryFn: () => searchCards(filters),
    enabled: filters.query ? filters.query.length > 0 : true,
  });
};

/**
 * Hook to get a single card by ID
 */
export const useCardDetail = (
  cardId: string
): UseQueryResult<CardDetail, Error> => {
  return useQuery({
    queryKey: ['cards', cardId],
    queryFn: () => getCardById(cardId),
    enabled: !!cardId,
  });
};

/**
 * Hook to get all cards from a specific set
 */
export const useSetCards = (
  author: string,
  setName: string,
  version: string
): UseQueryResult<GetCardsResponse, Error> => {
  return useQuery({
    queryKey: ['cards', 'set', author, setName, version],
    queryFn: () => getCardsBySet(author, setName, version),
    enabled: !!(author && setName && version),
  });
};

