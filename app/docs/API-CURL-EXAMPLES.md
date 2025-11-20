# OpenTCG Backend API - Complete curl Examples

This document provides comprehensive curl examples for all backend API endpoints.

**Base URL:** `http://localhost:3000/api/v1`

---

## 📋 Table of Contents

1. [Card Sets Endpoints](#card-sets-endpoints)
2. [Cards Endpoints](#cards-endpoints)
3. [Search & Filter Examples](#search--filter-examples)

---

## 🗂️ Card Sets Endpoints

### 1. Get ALL Available Sets (from file system)

Returns all card set files available in the `data/cards/` directory.

**Endpoint:** `GET /api/v1/cards/sets/available`

```bash
# Get all available sets
curl http://localhost:3000/api/v1/cards/sets/available

# Filter by author
curl "http://localhost:3000/api/v1/cards/sets/available?author=pokemon"

# Filter by official status
curl "http://localhost:3000/api/v1/cards/sets/available?official=true"

# Combine filters
curl "http://localhost:3000/api/v1/cards/sets/available?author=pokemon&official=true"
```

**Response Example:**

```json
{
  "sets": [
    {
      "author": "pokemon",
      "setName": "base-set",
      "version": "1.0",
      "totalCards": 102,
      "official": true,
      "dateReleased": "1999-01-09",
      "description": "Pokemon Trading Card Game Base Set...",
      "logoUrl": "https://www.pikawiz.com/images/logos/base1-logo.png",
      "filename": "pokemon-base-set-v1.0.json"
    },
    {
      "author": "pokemon",
      "setName": "jungle",
      "version": "1.0",
      "totalCards": 64,
      "official": true,
      "dateReleased": "1999-06-16",
      "description": "Pokemon Trading Card Game Jungle Set...",
      "logoUrl": "https://www.pikawiz.com/images/logos/base2-logo.png",
      "filename": "pokemon-jungle-v1.0.json"
    },
    {
      "author": "pokemon",
      "setName": "fossil",
      "version": "1.0",
      "totalCards": 62,
      "official": true,
      "dateReleased": "1999-10-10",
      "description": "Pokemon Trading Card Game Fossil Set...",
      "logoUrl": "https://www.pikawiz.com/images/logos/base3-logo.png",
      "filename": "pokemon-fossil-v1.0.json"
    }
  ],
  "total": 3
}
```

---

### 2. Get LOADED Sets (in memory/cache)

Returns only sets that have been loaded via `POST /api/v1/cards/load`.

**Endpoint:** `GET /api/v1/cards/sets`

```bash
# Get all loaded sets
curl http://localhost:3000/api/v1/cards/sets

# Filter loaded sets by author
curl "http://localhost:3000/api/v1/cards/sets?author=pokemon"

# Filter loaded sets by official status
curl "http://localhost:3000/api/v1/cards/sets?official=true"
```

**Response Example:**

```json
{
  "sets": [
    {
      "author": "pokemon",
      "setName": "base-set",
      "setIdentifier": "base-set",
      "version": "1.0",
      "totalCards": 102,
      "official": true,
      "dateReleased": "1999-01-09",
      "description": "Pokemon Trading Card Game Base Set...",
      "loadedAt": "2025-11-20T10:30:00.000Z",
      "logoUrl": "https://www.pikawiz.com/images/logos/base1-logo.png"
    }
  ],
  "total": 1
}
```

---

### 3. Load Card Sets into Memory

Load one or more card sets from JSON files into the backend memory/cache.

**Endpoint:** `POST /api/v1/cards/load`

```bash
# Load a single set
curl -X POST http://localhost:3000/api/v1/cards/load \
  -H "Content-Type: application/json" \
  -d '{
    "sets": [
      {
        "author": "pokemon",
        "setName": "base-set",
        "version": "1.0"
      }
    ]
  }'

# Load multiple sets at once
curl -X POST http://localhost:3000/api/v1/cards/load \
  -H "Content-Type: application/json" \
  -d '{
    "sets": [
      {
        "author": "pokemon",
        "setName": "base-set",
        "version": "1.0"
      },
      {
        "author": "pokemon",
        "setName": "jungle",
        "version": "1.0"
      },
      {
        "author": "pokemon",
        "setName": "fossil",
        "version": "1.0"
      }
    ]
  }'
```

**Response Example:**

```json
{
  "success": true,
  "totalLoaded": 102,
  "results": [
    {
      "success": true,
      "author": "pokemon",
      "setName": "base-set",
      "version": "1.0",
      "loaded": 102,
      "filename": "pokemon-base-set-v1.0.json"
    }
  ]
}
```

---

## 🃏 Cards Endpoints

### 4. Preview Cards from a Specific Set (Recommended)

Preview all cards from a set **without loading them into memory first**. This is the recommended way to view cards as it doesn't require the set to be loaded.

**Endpoint:** `GET /api/v1/cards/sets/preview/{author}/{setName}/v{version}`

```bash
# Preview Base Set cards
curl http://localhost:3000/api/v1/cards/sets/preview/pokemon/base-set/v1.0

# Preview Jungle cards
curl http://localhost:3000/api/v1/cards/sets/preview/pokemon/jungle/v1.0

# Preview Fossil cards
curl http://localhost:3000/api/v1/cards/sets/preview/pokemon/fossil/v1.0
```

**Response Example:**

```json
{
  "set": {
    "author": "pokemon",
    "setName": "base-set",
    "version": "1.0",
    "totalCards": 102,
    "official": true,
    "dateReleased": "1999-01-09",
    "description": "Pokemon Trading Card Game Base Set...",
    "logoUrl": "https://www.pikawiz.com/images/logos/base1-logo.png"
  },
  "cards": [
    {
      "cardId": "pokemon-base-set-v1.0-alakazam--1",
      "name": "Alakazam",
      "cardNumber": "1",
      "pokemonType": "PSYCHIC",
      "rarity": "RARE_HOLO",
      "hp": 80,
      "imageUrl": "https://www.pikawiz.com/images/baseset/1.png"
    },
    {
      "cardId": "pokemon-base-set-v1.0-blastoise--2",
      "name": "Blastoise",
      "cardNumber": "2",
      "pokemonType": "WATER",
      "rarity": "RARE_HOLO",
      "hp": 100,
      "imageUrl": "https://www.pikawiz.com/images/baseset/2.png"
    }
    // ... all 102 cards
  ],
  "count": 102
}
```

---

### 5. Get All Cards from a Specific Set (Loaded Sets Only)

Retrieve all cards from a set that has been **loaded into memory**. Requires the set to be loaded first via `POST /api/v1/cards/load`.

**Endpoint:** `GET /api/v1/cards/sets/{author}/{setName}/v{version}`

```bash
# Get Base Set cards (must be loaded first)
curl http://localhost:3000/api/v1/cards/sets/pokemon/base-set/v1.0

# Get Jungle cards (must be loaded first)
curl http://localhost:3000/api/v1/cards/sets/pokemon/jungle/v1.0

# Get Fossil cards (must be loaded first)
curl http://localhost:3000/api/v1/cards/sets/pokemon/fossil/v1.0
```

**Response Example:**

```json
{
  "set": {
    "author": "pokemon",
    "setName": "base-set",
    "version": "1.0",
    "totalCards": 102,
    "official": true,
    "dateReleased": "1999-01-09",
    "description": "Pokemon Trading Card Game Base Set...",
    "loadedAt": "2025-11-20T10:30:00.000Z",
    "logoUrl": "https://www.pikawiz.com/images/logos/base1-logo.png"
  },
  "cards": [
    {
      "cardId": "pokemon-base-set-v1.0-alakazam--1",
      "name": "Alakazam",
      "cardNumber": "1",
      "pokemonType": "PSYCHIC",
      "rarity": "RARE_HOLO",
      "hp": 80,
      "imageUrl": "https://www.pikawiz.com/images/baseset/1.png"
    },
    {
      "cardId": "pokemon-base-set-v1.0-blastoise--2",
      "name": "Blastoise",
      "cardNumber": "2",
      "pokemonType": "WATER",
      "rarity": "RARE_HOLO",
      "hp": 100,
      "imageUrl": "https://www.pikawiz.com/images/baseset/2.png"
    }
    // ... all 102 cards
  ],
  "count": 102
}
```

---

### 6. Get ALL Loaded Cards (across all sets)

Retrieve all cards from all loaded sets.

**Endpoint:** `GET /api/v1/cards/search`

```bash
# Get all loaded cards (default limit: 50)
curl http://localhost:3000/api/v1/cards/search

# Get ALL cards with high limit (recommended)
curl "http://localhost:3000/api/v1/cards/search?limit=500"

# Get first 100 cards (page 1)
curl "http://localhost:3000/api/v1/cards/search?limit=100&offset=0"

# Get next 100 cards (page 2)
curl "http://localhost:3000/api/v1/cards/search?limit=100&offset=100"

# Get next 100 cards (page 3)
curl "http://localhost:3000/api/v1/cards/search?limit=100&offset=200"
```

**Response Example:**

```json
{
  "results": [
    {
      "cardId": "pokemon-base-set-v1.0-alakazam--1",
      "name": "Alakazam",
      "cardNumber": "1",
      "setName": "pokemon-base-set",
      "cardType": "POKEMON",
      "pokemonType": "PSYCHIC",
      "rarity": "RARE_HOLO",
      "hp": 80,
      "imageUrl": "https://www.pikawiz.com/images/baseset/1.png"
    },
    {
      "cardId": "pokemon-jungle-v1.0-clefable--1",
      "name": "Clefable",
      "cardNumber": "1",
      "setName": "pokemon-jungle",
      "cardType": "POKEMON",
      "pokemonType": "COLORLESS",
      "rarity": "RARE_HOLO",
      "hp": 70,
      "imageUrl": "https://www.pikawiz.com/images/jungle/1.png"
    }
    // ... more cards from all loaded sets
  ],
  "total": 228,
  "limit": 500,
  "offset": 0
}
```

---

### 7. Get Single Card by ID

Retrieve detailed information for a specific card.

**Endpoint:** `GET /api/v1/cards/{cardId}`

```bash
# Get Pikachu from Base Set
curl http://localhost:3000/api/v1/cards/pokemon-base-set-v1.0-pikachu-25

# Get Charizard from Base Set
curl http://localhost:3000/api/v1/cards/pokemon-base-set-v1.0-charizard-4
```

**Response Example:**

```json
{
  "cardId": "pokemon-base-set-v1.0-pikachu-25",
  "instanceId": "pokemon-base-set-v1.0-pikachu-25-instance-1",
  "name": "Pikachu",
  "cardNumber": "25",
  "setName": "pokemon-base-set",
  "cardType": "POKEMON",
  "pokemonType": "LIGHTNING",
  "rarity": "COMMON",
  "hp": 40,
  "stage": "BASIC",
  "imageUrl": "https://www.pikawiz.com/images/baseset/25.png",
  "artist": "Mitsuhiro Arita",
  "attacks": [
    {
      "name": "Thunder Jolt",
      "cost": ["LIGHTNING", "LIGHTNING"],
      "damage": 30,
      "description": "Flip a coin. If tails, Pikachu does 10 damage to itself."
    }
  ],
  "weakness": {
    "type": "FIGHTING",
    "value": "×2"
  },
  "retreatCost": 1
}
```

---

## 🔍 Search & Filter Examples

### 8. Search Cards by Name

```bash
# Search for Pikachu
curl "http://localhost:3000/api/v1/cards/search?query=Pikachu"

# Search for cards with "Char" in the name
curl "http://localhost:3000/api/v1/cards/search?query=Char"
```

---

### 9. Filter by Pokémon Type

```bash
# Get all Fire-type cards
curl "http://localhost:3000/api/v1/cards/search?pokemonType=FIRE"

# Get all Water-type cards
curl "http://localhost:3000/api/v1/cards/search?pokemonType=WATER"

# Get all Psychic-type cards
curl "http://localhost:3000/api/v1/cards/search?pokemonType=PSYCHIC"
```

---

### 10. Filter by Rarity

```bash
# Get all holo rare cards
curl "http://localhost:3000/api/v1/cards/search?rarity=RARE_HOLO"

# Get all rare cards
curl "http://localhost:3000/api/v1/cards/search?rarity=RARE"

# Get all common cards
curl "http://localhost:3000/api/v1/cards/search?rarity=COMMON"
```

---

### 11. Filter by Card Type

```bash
# Get all Pokémon cards
curl "http://localhost:3000/api/v1/cards/search?cardType=POKEMON"

# Get all Trainer cards
curl "http://localhost:3000/api/v1/cards/search?cardType=TRAINER"

# Get all Energy cards
curl "http://localhost:3000/api/v1/cards/search?cardType=ENERGY"
```

---

### 12. Filter by Author

```bash
# Get all cards from pokemon author
curl "http://localhost:3000/api/v1/cards/search?author=pokemon"
```

---

### 13. Combine Multiple Filters

```bash
# Get all rare holo Water-type Pokémon
curl "http://localhost:3000/api/v1/cards/search?pokemonType=WATER&rarity=RARE_HOLO&cardType=POKEMON"

# Search for Fire-type cards with "char" in the name
curl "http://localhost:3000/api/v1/cards/search?query=char&pokemonType=FIRE"

# Get first 20 common cards
curl "http://localhost:3000/api/v1/cards/search?rarity=COMMON&limit=20&offset=0"
```

---

## 📊 Quick Reference Table

| Action | Endpoint | Method |
|--------|----------|--------|
| **Get available sets (file system)** | `/api/v1/cards/sets/available` | GET |
| **Get loaded sets (memory)** | `/api/v1/cards/sets` | GET |
| **Load sets into memory** | `/api/v1/cards/load` | POST |
| **Preview cards from set (recommended)** | `/api/v1/cards/sets/preview/{author}/{setName}/v{version}` | GET |
| **Get cards from loaded set** | `/api/v1/cards/sets/{author}/{setName}/v{version}` | GET |
| **Get all loaded cards** | `/api/v1/cards/search?limit=500` | GET |
| **Get single card** | `/api/v1/cards/{cardId}` | GET |
| **Search cards by name** | `/api/v1/cards/search?query={name}` | GET |
| **Filter by Pokémon type** | `/api/v1/cards/search?pokemonType={type}` | GET |
| **Filter by rarity** | `/api/v1/cards/search?rarity={rarity}` | GET |

---

## 🎯 Key Differences

### Available Sets vs Loaded Sets

**Available Sets** (`GET /api/v1/cards/sets/available`):
- Shows all card set files in the `data/cards/` directory
- These sets MAY or MAY NOT be loaded into memory
- Use this to see what can be loaded
- Includes `filename` field

**Loaded Sets** (`GET /api/v1/cards/sets`):
- Shows only sets currently loaded in backend memory/cache
- These are the sets that have been loaded via `POST /api/v1/cards/load`
- Use this to see what's currently queryable
- Includes `loadedAt` timestamp

### Example Workflow

#### Quick Preview (Recommended - No Loading Required)

1. **Check what's available:**
   ```bash
   curl http://localhost:3000/api/v1/cards/sets/available
   ```

2. **Preview the cards directly (no loading required):**
   ```bash
   curl http://localhost:3000/api/v1/cards/sets/preview/pokemon/base-set/v1.0
   ```

#### Full Load Workflow (For Search & Filter)

1. **Check what's available:**
   ```bash
   curl http://localhost:3000/api/v1/cards/sets/available
   ```

2. **Load a set:**
   ```bash
   curl -X POST http://localhost:3000/api/v1/cards/load \
     -H "Content-Type: application/json" \
     -d '{"sets": [{"author": "pokemon", "setName": "base-set", "version": "1.0"}]}'
   ```

3. **Verify it's loaded:**
   ```bash
   curl http://localhost:3000/api/v1/cards/sets
   ```

4. **Query the cards:**
   ```bash
   curl http://localhost:3000/api/v1/cards/sets/pokemon/base-set/v1.0
   ```

5. **Search across all loaded cards:**
   ```bash
   curl "http://localhost:3000/api/v1/cards/search?query=Pikachu"
   ```

---

## 💡 Tips

1. **Use Preview for browsing**: Use the `/preview/` endpoint to view cards without loading them into memory first (recommended for most use cases)
2. **Load for searching**: Only load sets into memory if you need to search/filter across multiple sets
3. **Get ALL cards**: Use `limit=500` or higher to ensure you get all loaded cards
4. **Pagination**: Use `limit` and `offset` for pagination
5. **URL encoding**: Set names with spaces need URL encoding (e.g., `base-set` instead of `Base Set`)
6. **Combining filters**: All query parameters can be combined

---

## 🔧 Frontend Implementation

These endpoints are implemented in the OpenTCG Frontend:

- **API Functions**: `src/features/cards/infrastructure/api/`
- **React Hooks**: `src/features/cards/application/hooks/`
- **Components**: `src/features/cards/presentation/`

### Example Frontend Usage

```typescript
// Get available sets
import { useAvailableSets } from '@/features/cards/application/hooks';
const { data: availableSets } = useAvailableSets();

// Get loaded sets
import { useSets } from '@/features/cards/application/hooks';
const { data: loadedSets } = useSets();

// Preview cards from a set (recommended - no loading required)
import { usePreviewSetCards } from '@/features/cards/application/hooks';
const { data: cards } = usePreviewSetCards('pokemon', 'base-set', '1.0');

// Get cards from loaded set
import { useSetCards } from '@/features/cards/application/hooks';
const { data: cards } = useSetCards('pokemon', 'base-set', '1.0');

// Get all loaded cards
import { useAllLoadedCards } from '@/features/cards/application/hooks';
const { data: allCards } = useAllLoadedCards(500);

// Search cards
import { useSearchCards } from '@/features/cards/application/hooks';
const { data: searchResults } = useSearchCards({ 
  query: 'Pikachu',
  pokemonType: 'LIGHTNING' 
});
```

---

**Last Updated:** November 20, 2025

