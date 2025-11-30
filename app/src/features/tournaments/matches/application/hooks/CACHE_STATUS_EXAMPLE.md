# How to Check if Decks are Cached

This guide shows how to check if decks are cached or being fetched from the API.

## Method 1: Using `useMatchDecks` Hook (Recommended)

The `useMatchDecks` hook provides cache status indicators:

```tsx
import { useMatchDecks } from '../../application/hooks';

function MatchComponent({ matchId, playerId }: { matchId: string; playerId: string }) {
  const { 
    matchState, 
    playerDeck, 
    opponentDeck, 
    decksCached,  // ✅ True if both decks are cached
    isFetching    // ✅ True if any query is actively fetching
  } = useMatchDecks(matchId, playerId);

  // Check individual deck cache status
  console.log('Player deck cached:', playerDeck.isCached);
  console.log('Opponent deck cached:', opponentDeck.isCached);
  console.log('Both decks cached:', decksCached);
  console.log('Currently fetching:', isFetching);
  console.log('Player deck last updated:', playerDeck.dataUpdatedAt 
    ? new Date(playerDeck.dataUpdatedAt) 
    : 'Never');

  return (
    <div>
      {decksCached && (
        <div className="bg-green-100 p-2 rounded">
          ✅ Decks loaded from cache
        </div>
      )}
      {isFetching && (
        <div className="bg-blue-100 p-2 rounded">
          🔄 Fetching decks from API...
        </div>
      )}
    </div>
  );
}
```

## Method 2: Using `useDeckWithCards` Hook Directly

Check cache status for a single deck:

```tsx
import { useDeckWithCards } from '../../application/hooks';

function DeckComponent({ deckId }: { deckId: string }) {
  const { 
    deck, 
    cards, 
    isCached,      // ✅ True if deck is cached
    isFetching,    // ✅ True if actively fetching
    isFetched,     // ✅ True if fetched at least once
    dataUpdatedAt  // ✅ Timestamp of last update
  } = useDeckWithCards(deckId);

  if (isCached) {
    console.log('Deck is cached!');
    console.log('Last updated:', new Date(dataUpdatedAt || 0));
  } else if (isFetching) {
    console.log('Fetching deck from API...');
  }

  return <div>{/* Render deck */}</div>;
}
```

## Method 3: Using `useDeckCacheStatus` Utility Hook

Directly check React Query cache:

```tsx
import { useDeckCacheStatus } from '../../application/hooks';

function CacheChecker({ deckId }: { deckId: string }) {
  const { isCached, data, dataUpdatedAt, status, fetchStatus } = useDeckCacheStatus(deckId);

  return (
    <div>
      <p>Deck ID: {deckId}</p>
      <p>Cached: {isCached ? '✅ Yes' : '❌ No'}</p>
      <p>Status: {status}</p>
      <p>Fetch Status: {fetchStatus}</p>
      {dataUpdatedAt && (
        <p>Last Updated: {new Date(dataUpdatedAt).toLocaleString()}</p>
      )}
    </div>
  );
}
```

## Understanding Cache Status Properties

### `isCached`
- **Type**: `boolean`
- **Meaning**: `true` if deck data exists in cache and is not currently loading
- **Use case**: Check if you can use cached data immediately

### `isFetching`
- **Type**: `boolean`
- **Meaning**: `true` when actively fetching (including background refetch)
- **Use case**: Show loading indicator during fetch

### `isFetched`
- **Type**: `boolean`
- **Meaning**: `true` if data has been fetched at least once
- **Use case**: Distinguish between "never fetched" and "loading"

### `dataUpdatedAt`
- **Type**: `number | undefined`
- **Meaning**: Timestamp (ms) of when data was last updated
- **Use case**: Show "Last updated X minutes ago"

### `decksCached` (from `useMatchDecks`)
- **Type**: `boolean`
- **Meaning**: `true` if both player and opponent decks are cached
- **Use case**: Quick check if all match decks are ready

## Example: Match State with Deck IDs

Given this match state:

```json
{
  "playerDeckId": "classic-fire-starter-deck",
  "opponentDeckId": "classic-grass-starter-deck",
  "playerState": {
    "hand": ["pokemon-base-set-v1.0-fire-energy--99", ...]
  }
}
```

You can check cache status like this:

```tsx
const { matchState, playerDeck, opponentDeck, decksCached } = useMatchDecks(matchId, playerId);

// Check if decks are cached
if (decksCached) {
  console.log('✅ Both decks are cached and ready!');
  console.log('Player deck:', playerDeck.deck?.name);
  console.log('Opponent deck:', opponentDeck.deck?.name);
  console.log('Player deck cards cached:', playerDeck.cards.size);
} else {
  console.log('⏳ Decks are being fetched...');
  console.log('Player deck fetching:', playerDeck.isFetching);
  console.log('Opponent deck fetching:', opponentDeck.isFetching);
}
```

## Debugging Cache Issues

To debug cache issues, check:

1. **Query Keys**: Ensure query keys match
   ```tsx
   // Deck query key: ['deck', deckId]
   // Card query key: ['card', cardId]
   ```

2. **Cache Status**: Use React Query DevTools
   ```tsx
   import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
   
   <ReactQueryDevtools initialIsOpen={false} />
   ```

3. **Network Tab**: Check if API requests are made
   - If `isCached: true` and no network request → Using cache ✅
   - If `isFetching: true` → Making API request 🔄

## Summary

- **`decksCached`**: Quick check if both decks are cached
- **`playerDeck.isCached`**: Check if player deck is cached
- **`opponentDeck.isCached`**: Check if opponent deck is cached
- **`isFetching`**: Check if actively fetching from API
- **`dataUpdatedAt`**: When data was last updated

All these properties are available from the `useMatchDecks` hook!

