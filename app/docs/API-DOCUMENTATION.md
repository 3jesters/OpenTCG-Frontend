# OpenTCG Frontend - Backend API Integration

## Overview

This document describes all backend API endpoints currently supported by the OpenTCG Frontend application.

**Base URL:** `http://localhost:3000/api/v1` (configurable via `REACT_APP_API_BASE_URL`)

---

## 📋 Supported API Endpoints

### 1. **Search Cards** 🔍

Search and filter cards across all sets.

**Endpoint:** `GET /cards/search`

**Query Parameters:**
- `query` (string, optional) - Text search query (card name, description)
- `cardType` (string, optional) - Filter by card type (POKEMON, TRAINER, ENERGY)
- `pokemonType` (string, optional) - Filter by Pokemon type (FIRE, WATER, GRASS, etc.)
- `author` (string, optional) - Filter by card set author
- `rarity` (string, optional) - Filter by rarity (COMMON, RARE, RARE_HOLO, etc.)
- `limit` (number, optional, default: 50) - Number of results per page (max: 500)
- `offset` (number, optional, default: 0) - Pagination offset

**Response Type:** `SearchCardsResponse`
```typescript
{
  results: CardSummary[];
  total: number;
  limit: number;
  offset: number;
}
```

**Example Request:**
```http
GET /api/v1/cards/search?query=Pikachu&cardType=POKEMON&limit=20&offset=0
```

**Implementation:**
```typescript
import { searchCards } from '@/features/cards/infrastructure/api/cardsApi';

const results = await searchCards({
  query: 'Pikachu',
  cardType: CardType.POKEMON,
  pokemonType: PokemonType.LIGHTNING,
  limit: 20,
  offset: 0,
});
```

---

### 2. **Get Card by ID** 🃏

Get full details for a single card by its unique `cardId`.

**Endpoint:** `GET /cards/:cardId`

**Path Parameters:**
- `cardId` (string, required) – Unique card identifier
  - Format: `{author}-{setName}-v{version}-{cardName}--{cardNumber}` (double dash before card number)
  - Example: `pokemon-base-set-v1.0-blastoise--2`, `pokemon-base-set-v1.0-alakazam--1`
  - The server normalizes small formatting differences.

**Response:** `200 OK` with a single card detail object, or `404 Not Found` if no card matches.

**Example Request:**
```http
GET /api/v1/cards/pokemon-base-set-v1.0-blastoise--2
```

**Implementation:**
```typescript
import { getCardById } from '@/features/cards/infrastructure/api/cardsApi';
import { useCardDetail } from '@/features/cards/application/hooks/useCards';

// Hook (e.g. in CardDetailPage)
const { data: card, isLoading, error } = useCardDetail(cardId);

// Or direct API call
const card = await getCardById('pokemon-base-set-v1.0-blastoise--2');
```

**Full spec:** See [GET-CARD-BY-ID.md](./GET-CARD-BY-ID.md) for cardId format, response shape, Pokémon/Trainer/Energy fields, and 404 handling.

---

### 3. **Get Cards by Set** 📦

Get all cards from a specific card set.

**Endpoint:** `GET /cards/sets/:author/:setName/v:version`

**Path Parameters:**
- `author` (string, required) - Set author/publisher
- `setName` (string, required) - Set name (URL encoded)
- `version` (string, required) - Set version number

**Response Type:** `GetCardsResponse`
```typescript
{
  cards: CardSummary[];
  setInfo: {
    author: string;
    setName: string;
    version: string;
    totalCards: number;
    official: boolean;
    dateReleased: string;
  };
}
```

**Example Request:**
```http
GET /api/v1/cards/sets/pokemon/Base%20Set/v1.0
```

**Implementation:**
```typescript
import { getCardsBySet } from '@/features/cards/infrastructure/api/cardsApi';

const response = await getCardsBySet('pokemon', 'Base Set', '1.0');
```

---

### 4. **List Card Sets** 📚

Get a list of all available card sets.

**Endpoint:** `GET /cards/sets`

**Query Parameters:**
- `author` (string, optional) - Filter by author
- `official` (boolean, optional) - Filter by official/community sets

**Response Type:** `GetSetsResponse`
```typescript
{
  sets: CardSet[];
  total: number;
}
```

**CardSet Object:**
```typescript
{
  author: string;
  setName: string;
  setIdentifier: string;
  version: string;
  totalCards: number;
  official: boolean;
  dateReleased: string;
  description?: string;
  loadedAt: string;
}
```

**Example Request:**
```http
GET /api/v1/cards/sets?author=pokemon&official=true
```

**Implementation:**
```typescript
import { getSets } from '@/features/cards/infrastructure/api/setsApi';

const response = await getSets({
  author: 'pokemon',
  official: true,
});
```

---

### 5. **Load Card Sets (Admin)** ⚙️

Load card sets from JSON files into the backend database.

**Endpoint:** `POST /cards/load`

**Request Body:** `LoadCardsRequest`
```typescript
{
  filePaths: string[];        // Array of JSON file paths to load
  overwrite?: boolean;        // Whether to overwrite existing sets
  validate?: boolean;         // Whether to validate cards before loading
}
```

**Response Type:** `LoadCardsResponse`
```typescript
{
  success: boolean;
  message: string;
  setsLoaded: number;
  cardsLoaded: number;
  errors?: string[];
}
```

**Example Request:**
```http
POST /api/v1/cards/load
Content-Type: application/json

{
  "filePaths": [
    "/data/pokemon-base-set-v1.0.json",
    "/data/pokemon-jungle-v1.0.json"
  ],
  "overwrite": false,
  "validate": true
}
```

**Implementation:**
```typescript
import { loadSets } from '@/features/cards/infrastructure/api/setsApi';

const response = await loadSets({
  filePaths: ['/data/pokemon-base-set-v1.0.json'],
  overwrite: false,
  validate: true,
});
```

---

## 🔧 API Client Configuration

### Base Configuration

The API client is configured in `src/shared/api/apiClient.ts`:

```typescript
import axios from 'axios';
import { API_BASE_URL } from '../constants';

class ApiClient {
  private client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const response = await this.client.get(endpoint, { params });
    return response.data;
  }

  async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await this.client.post(endpoint, data);
    return response.data;
  }
}

export const apiClient = new ApiClient();
```

### Environment Configuration

Set the backend URL in `.env`:

```bash
REACT_APP_API_BASE_URL=http://localhost:3000/api/v1
```

For production:
```bash
REACT_APP_API_BASE_URL=https://api.opentcg.com/v1
```

---

## 🎣 React Query Hooks

All API endpoints are wrapped in React Query hooks for easy use in components:

### Card Hooks

```typescript
// Search cards with filters
const { data, isLoading, error } = useSearchCards({
  query: 'Pikachu',
  cardType: CardType.POKEMON,
  limit: 20,
});

// Get single card details
const { data: card } = useCardDetail('pokemon-base-set-v1.0-pikachu-25');

// Get all cards from a set
const { data: setCards } = useSetCards('pokemon', 'Base Set', '1.0');
```

### Set Hooks

```typescript
// Get all available sets
const { data: sets } = useSets({
  author: 'pokemon',
  official: true,
});

// Load sets (admin operation)
const { mutate: loadSets } = useLoadSets();
loadSets({
  filePaths: ['/data/set.json'],
  validate: true,
});
```

---

## 📊 API Response Types Summary

| Endpoint | Response Type | Contains |
|----------|--------------|----------|
| `GET /cards/search` | `SearchCardsResponse` | `results[]`, `total`, `limit`, `offset` |
| `GET /cards/:cardId` | `CardDetail` | Full card information |
| `GET /cards/sets/:author/:set/v:version` | `GetCardsResponse` | `cards[]`, `setInfo` |
| `GET /cards/sets` | `GetSetsResponse` | `sets[]`, `total` |
| `POST /cards/load` | `LoadCardsResponse` | `success`, `message`, `setsLoaded`, `cardsLoaded` |

---

## 🔐 Error Handling

All API calls return standardized error responses:

```typescript
interface ApiError {
  statusCode: number;
  message: string;
  details?: any;
}
```

**Common Status Codes:**
- `200` - Success
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (card/set doesn't exist)
- `500` - Internal Server Error

**Example Error Handling:**

```typescript
try {
  const card = await getCardById('invalid-id');
} catch (error) {
  if (error.statusCode === 404) {
    console.error('Card not found');
  } else if (error.statusCode === 500) {
    console.error('Server error:', error.message);
  }
}
```

---

## 🚀 Usage Examples

### Complete Search Flow

```typescript
import { useSearchCards } from '@/features/cards/application/hooks';
import { CardType, PokemonType } from '@/types';

function SearchPage() {
  const [filters, setFilters] = useState({
    query: '',
    cardType: undefined,
    pokemonType: undefined,
    limit: 20,
    offset: 0,
  });

  const { data, isLoading, error } = useSearchCards(filters);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>Found {data.total} cards</h1>
      {data.results.map(card => (
        <CardItem key={card.cardId} card={card} />
      ))}
    </div>
  );
}
```

### Complete Card Detail Flow

```typescript
import { useCardDetail } from '@/features/cards/application/hooks';
import { useParams } from 'react-router-dom';

function CardDetailPage() {
  const { cardId } = useParams();
  const { data: card, isLoading } = useCardDetail(cardId!);

  if (isLoading) return <div>Loading...</div>;
  if (!card) return <div>Card not found</div>;

  return (
    <div>
      <h1>{card.name}</h1>
      <img src={card.imageUrl} alt={card.name} />
      <p>HP: {card.hp}</p>
      <p>Type: {card.pokemonType}</p>
      {/* More card details */}
    </div>
  );
}
```

---

## 📝 API Endpoint Files

All API endpoints are defined in:

- **Constants:** `src/shared/constants/api.ts`
- **Cards API:** `src/features/cards/infrastructure/api/cardsApi.ts`
- **Sets API:** `src/features/cards/infrastructure/api/setsApi.ts`
- **Hooks:** `src/features/cards/application/hooks/useCards.ts` & `useSets.ts`
- **Types:** `src/types/api.types.ts`

---

## 🔄 Future API Endpoints (Planned)

These endpoints are planned but not yet implemented:

- `GET /cards/random` - Get random cards
- `GET /cards/popular` - Get most viewed/popular cards
- `POST /cards/:cardId/favorite` - Add card to favorites
- `GET /decks` - List user decks
- `POST /decks` - Create new deck
- `PUT /decks/:deckId` - Update deck
- `DELETE /decks/:deckId` - Delete deck

---

**Last Updated:** 2024-11-19  
**API Version:** v1

