/**
 * OpenTCG Frontend - Card Data Hooks
 * Custom hooks for fetching card data with React Query
 */

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { searchCards, getCardById, getCardsBySet, previewCardsBySet, previewCardDetails, getAllLoadedCards } from '../../infrastructure/api';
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
 * Hook to get all cards from a specific set (loaded in memory)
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

/**
 * Hook to preview cards from a specific set (without loading into memory)
 */
export const usePreviewSetCards = (
  author: string,
  setName: string,
  version: string
): UseQueryResult<GetCardsResponse, Error> => {
  return useQuery({
    queryKey: ['cards', 'preview', author, setName, version],
    queryFn: () => previewCardsBySet(author, setName, version),
    enabled: !!(author && setName && version),
  });
};

/**
 * Hook to get all loaded cards (across all sets)
 */
export const useAllLoadedCards = (
  limit: number = 500
): UseQueryResult<SearchCardsResponse, Error> => {
  return useQuery({
    queryKey: ['cards', 'all-loaded', limit],
    queryFn: () => getAllLoadedCards(limit),
  });
};

/**
 * Hook to preview card details from a specific set (without loading into memory)
 */
export const usePreviewCardDetails = (
  author: string,
  setName: string,
  version: string,
  cardNumber: string
): UseQueryResult<CardDetail, Error> => {
  return useQuery({
    queryKey: ['cards', 'preview-detail', author, setName, version, cardNumber],
    queryFn: () => previewCardDetails(author, setName, version, cardNumber),
    enabled: !!(author && setName && version && cardNumber),
  });
};

