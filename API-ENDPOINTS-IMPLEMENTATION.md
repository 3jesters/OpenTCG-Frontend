# OpenTCG Frontend - Complete API Endpoints Implementation

This document summarizes the complete implementation of all backend API endpoints in the frontend.

**Date:** November 20, 2025  
**Status:** ✅ Complete

---

## 📊 Implementation Summary

All backend API endpoints are now fully implemented and integrated into the frontend application.

### ✅ Implemented Endpoints

| # | Endpoint | Purpose | API Function | React Hook | Status |
|---|----------|---------|--------------|------------|--------|
| 1 | `GET /cards/sets/available` | Get available sets (file system) | `getAvailableSets()` | `useAvailableSets()` | ✅ Complete |
| 2 | `GET /cards/sets` | Get loaded sets (memory) | `getSets()` | `useSets()` | ✅ Complete |
| 3 | `POST /cards/load` | Load sets into memory | `loadSets()` | `useLoadSets()` | ✅ Complete |
| 4 | `GET /cards/sets/preview/{author}/{setName}/v{version}` | Preview cards from set (no loading) | `previewCardsBySet()` | `usePreviewSetCards()` | ✅ Complete |
| 5 | `GET /cards/sets/{author}/{setName}/v{version}` | Get cards from loaded set | `getCardsBySet()` | `useSetCards()` | ✅ Complete |
| 6 | `GET /cards/search` | Search/filter cards | `searchCards()` | `useSearchCards()` | ✅ Complete |
| 7 | `GET /cards/search?limit=500` | Get all loaded cards | `getAllLoadedCards()` | `useAllLoadedCards()` | ✅ Complete |
| 8 | `GET /cards/{cardId}` | Get single card | `getCardById()` | `useCardDetail()` | ✅ Complete |

---

## 🗂️ File Structure

### API Constants

**File:** `app/src/shared/constants/api.ts`

```typescript
export const API_ENDPOINTS = {
  CARDS: {
    BASE: '/cards',
    LOAD: '/cards/load',
    SEARCH: '/cards/search',
    BY_ID: (cardId: string) => `/cards/${cardId}`,
    BY_SET: (author: string, setName: string, version: string) => 
      `/cards/sets/${author}/${encodeURIComponent(setName)}/v${version}`,
    PREVIEW_SET: (author: string, setName: string, version: string) =>
      `/cards/sets/preview/${author}/${encodeURIComponent(setName)}/v${version}`,
  },
  SETS: {
    BASE: '/cards/sets',
    LIST: '/cards/sets', // Loaded sets (in memory/cache)
    AVAILABLE: '/cards/sets/available', // Available sets (from file system)
  },
} as const;
```

---

### API Service Layer

#### Sets API

**File:** `app/src/features/cards/infrastructure/api/setsApi.ts`

```typescript
// Get loaded sets (in memory/cache)
export const getSets = async (filters?: {
  author?: string;
  official?: boolean;
}): Promise<GetSetsResponse>

// Get available sets from file system
export const getAvailableSets = async (filters?: {
  author?: string;
  official?: boolean;
}): Promise<GetSetsResponse>

// Load sets into memory
export const loadSets = async (
  request: LoadCardsRequest
): Promise<LoadCardsResponse>
```

#### Cards API

**File:** `app/src/features/cards/infrastructure/api/cardsApi.ts`

```typescript
// Search cards with filters
export const searchCards = async (
  filters: SearchFilters
): Promise<SearchCardsResponse>

// Get single card by ID
export const getCardById = async (
  cardId: string
): Promise<CardDetail>

// Preview cards from a specific set (without loading)
export const previewCardsBySet = async (
  author: string,
  setName: string,
  version: string
): Promise<GetCardsResponse>

// Get all cards from a specific set (loaded in memory)
export const getCardsBySet = async (
  author: string,
  setName: string,
  version: string
): Promise<GetCardsResponse>

// Get all loaded cards (across all sets)
export const getAllLoadedCards = async (
  limit: number = 500
): Promise<SearchCardsResponse>
```

---

### React Hooks

#### Set Hooks

**File:** `app/src/features/cards/application/hooks/useSets.ts`

```typescript
// Hook to get loaded sets (in memory/cache)
export const useSets = (
  filters?: { author?: string; official?: boolean },
  options?: UseQueryOptions
): UseQueryResult<GetSetsResponse, Error>

// Hook to get available sets from file system
export const useAvailableSets = (
  filters?: { author?: string; official?: boolean },
  options?: UseQueryOptions
): UseQueryResult<GetSetsResponse, Error>

// Hook to load card sets (mutation)
export const useLoadSets = (): UseMutationResult<
  LoadCardsResponse,
  Error,
  LoadCardsRequest
>
```

#### Card Hooks

**File:** `app/src/features/cards/application/hooks/useCards.ts`

```typescript
// Hook to search cards with filters
export const useSearchCards = (
  filters: SearchFilters
): UseQueryResult<SearchCardsResponse, Error>

// Hook to get single card by ID
export const useCardDetail = (
  cardId: string
): UseQueryResult<CardDetail, Error>

// Hook to preview cards from a specific set (without loading)
export const usePreviewSetCards = (
  author: string,
  setName: string,
  version: string
): UseQueryResult<GetCardsResponse, Error>

// Hook to get all cards from a specific set (loaded in memory)
export const useSetCards = (
  author: string,
  setName: string,
  version: string
): UseQueryResult<GetCardsResponse, Error>

// Hook to get all loaded cards (across all sets)
export const useAllLoadedCards = (
  limit: number = 500
): UseQueryResult<SearchCardsResponse, Error>
```

---

## 🎨 UI Implementation

### Set Browser Page

**File:** `app/src/features/cards/presentation/pages/SetBrowserPage.tsx`

The Set Browser Page now includes:

1. **View Mode Toggle**: Switch between "Available Sets" and "Loaded Sets"
   - 📂 **Available Sets**: Shows all sets in the file system
   - 💾 **Loaded Sets**: Shows only sets currently in memory

2. **Filters**: Filter by author and official status

3. **Visual Indicators**: Clear labels showing which view mode is active

**Usage Example:**

```typescript
import { SetBrowserPage } from '@/features/cards/presentation/pages/SetBrowserPage';

// Component automatically handles:
// - Fetching available sets from file system
// - Fetching loaded sets from memory
// - Switching between views
// - Applying filters
// - Caching data for session
```

---

## 🔧 Caching Strategy

### Query Cache Configuration

**File:** `app/src/config/queryClient.ts`

```typescript
// Loaded sets - cache for entire session
queryClient.setQueryDefaults(['sets', 'loaded'], {
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});

// Available sets - cache for entire session
queryClient.setQueryDefaults(['sets', 'available'], {
  staleTime: Infinity,
  gcTime: Infinity,
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});
```

**Benefits:**
- ⚡ Instant data access after first load
- 🚀 No unnecessary network requests
- 💾 Data persists for entire session
- 🔄 Manual invalidation when needed

---

## 📝 Usage Examples

### 1. Get Available Sets

```typescript
import { useAvailableSets } from '@/features/cards/application/hooks';

function MyComponent() {
  const { data, isLoading, error } = useAvailableSets({
    author: 'pokemon',
    official: true,
  });

  return (
    <div>
      <h2>Available Sets: {data?.total}</h2>
      {data?.sets.map(set => (
        <div key={set.setIdentifier}>{set.setName}</div>
      ))}
    </div>
  );
}
```

---

### 2. Get Loaded Sets

```typescript
import { useSets } from '@/features/cards/application/hooks';

function MyComponent() {
  const { data, isLoading } = useSets();

  return (
    <div>
      <h2>Loaded Sets: {data?.total}</h2>
      {data?.sets.map(set => (
        <div key={set.setIdentifier}>
          {set.setName} (Loaded at: {set.loadedAt})
        </div>
      ))}
    </div>
  );
}
```

---

### 3. Get All Loaded Cards

```typescript
import { useAllLoadedCards } from '@/features/cards/application/hooks';

function MyComponent() {
  const { data, isLoading } = useAllLoadedCards(500);

  return (
    <div>
      <h2>Total Cards: {data?.total}</h2>
      {data?.results.map(card => (
        <div key={card.cardId}>{card.name}</div>
      ))}
    </div>
  );
}
```

---

### 4. Search Cards

```typescript
import { useSearchCards } from '@/features/cards/application/hooks';

function MyComponent() {
  const { data } = useSearchCards({
    query: 'Pikachu',
    pokemonType: 'LIGHTNING',
    rarity: 'RARE_HOLO',
    limit: 20,
  });

  return (
    <div>
      {data?.results.map(card => (
        <div key={card.cardId}>{card.name}</div>
      ))}
    </div>
  );
}
```

---

### 5. Preview Cards from Specific Set (Recommended)

```typescript
import { usePreviewSetCards } from '@/features/cards/application/hooks';

function MyComponent() {
  // Preview cards without loading the set into memory
  const { data } = usePreviewSetCards('pokemon', 'base-set', '1.0');

  return (
    <div>
      <h2>{data?.set.setName} - {data?.count} cards</h2>
      {data?.cards.map(card => (
        <div key={card.cardId}>{card.name}</div>
      ))}
    </div>
  );
}
```

---

### 6. Get Cards from Loaded Set

```typescript
import { useSetCards } from '@/features/cards/application/hooks';

function MyComponent() {
  // Get cards from a set that's loaded in memory
  const { data } = useSetCards('pokemon', 'base-set', '1.0');

  return (
    <div>
      <h2>{data?.set.setName} - {data?.count} cards</h2>
      {data?.cards.map(card => (
        <div key={card.cardId}>{card.name}</div>
      ))}
    </div>
  );
}
```

---

### 6. Load Sets (Mutation)

```typescript
import { useLoadSets } from '@/features/cards/application/hooks';

function MyComponent() {
  const { mutate: loadSets, isPending } = useLoadSets();

  const handleLoadSets = () => {
    loadSets({
      sets: [
        { author: 'pokemon', setName: 'base-set', version: '1.0' },
        { author: 'pokemon', setName: 'jungle', version: '1.0' },
      ],
    });
  };

  return (
    <button onClick={handleLoadSets} disabled={isPending}>
      {isPending ? 'Loading...' : 'Load Sets'}
    </button>
  );
}
```

---

## 🌐 curl Examples

For complete curl examples of all endpoints, see:

**📄 [`app/docs/API-CURL-EXAMPLES.md`](app/docs/API-CURL-EXAMPLES.md)**

Quick reference:

```bash
# Get available sets
curl http://localhost:3000/api/v1/cards/sets/available

# Get loaded sets
curl http://localhost:3000/api/v1/cards/sets

# Preview cards from specific set (recommended - no loading required)
curl http://localhost:3000/api/v1/cards/sets/preview/pokemon/base-set/v1.0

# Get cards from loaded set
curl http://localhost:3000/api/v1/cards/sets/pokemon/base-set/v1.0

# Get all loaded cards
curl "http://localhost:3000/api/v1/cards/search?limit=500"

# Search for Pikachu
curl "http://localhost:3000/api/v1/cards/search?query=Pikachu"
```

---

## 🎯 Key Differences

### Available Sets vs Loaded Sets

| Feature | Available Sets | Loaded Sets |
|---------|---------------|-------------|
| **Endpoint** | `/cards/sets/available` | `/cards/sets` |
| **Source** | File system | Memory/cache |
| **Shows** | All set files | Only loaded sets |
| **Use Case** | See what CAN be loaded | See what IS loaded |
| **Includes** | `filename` field | `loadedAt` timestamp |

---

## ✅ Testing Checklist

- [x] API constants defined
- [x] API service functions implemented
- [x] React hooks created
- [x] UI components updated
- [x] Cache strategy configured
- [x] Documentation created
- [x] curl examples provided
- [x] TypeScript types aligned

---

## 📚 Related Documentation

- **API curl Examples**: [`app/docs/API-CURL-EXAMPLES.md`](app/docs/API-CURL-EXAMPLES.md)
- **API Documentation**: [`app/docs/API-DOCUMENTATION.md`](app/docs/API-DOCUMENTATION.md)
- **Project Rules**: [`.cursorrules`](.cursorrules)

---

## 🚀 Next Steps

The frontend is now fully equipped to:

1. ✅ View available sets from file system
2. ✅ View loaded sets in memory
3. ✅ Load sets into backend
4. ✅ **Preview cards from any set (without loading)**
5. ✅ Browse cards from loaded sets
6. ✅ Search and filter all loaded cards
7. ✅ View detailed card information

**All backend API endpoints are now supported!** 🎉

### 🎯 Recommended Workflow

**For browsing cards:**
- Use `usePreviewSetCards()` - No loading required, instant access

**For advanced searching:**
- Load sets first with `useLoadSets()`
- Then use `useSearchCards()` to search across all loaded cards

---

**Last Updated:** November 20, 2025

