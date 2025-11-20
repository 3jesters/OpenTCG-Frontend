# OpenTCG Frontend - Caching Strategy

## 📦 Session-Long Caching Implementation

**Last Updated:** November 19, 2024

---

## ✅ SetBrowserPage - Infinite Cache

### Implementation

The **Browse Sets** page (`/sets`) now makes a real API call and caches the data for the **entire user session**.

### How It Works

```typescript
// In queryClient.ts - Configure sets cache to last entire session
queryClient.setQueryDefaults(['sets'], {
  staleTime: Infinity,           // Never consider data stale
  gcTime: Infinity,              // Keep in cache forever (until page refresh)
  refetchOnMount: false,         // Don't refetch when component mounts
  refetchOnWindowFocus: false,   // Don't refetch on window focus
  refetchOnReconnect: false,     // Don't refetch on reconnect
});
```

### What This Means

| Event | Behavior |
|-------|----------|
| **First Visit** | ✅ Makes API call to `GET /cards/sets` |
| **Return to Page** | ✅ Uses cached data (no API call) |
| **Navigate Away & Back** | ✅ Uses cached data (no API call) |
| **Window Focus** | ✅ Uses cached data (no API call) |
| **Internet Reconnect** | ✅ Uses cached data (no API call) |
| **Browser Refresh** | ❌ Cache cleared, new API call made |
| **Close & Reopen Tab** | ❌ New session, new API call made |

---

## 🎯 Benefits

### 1. **Performance**
- ⚡ Instant page loads after first fetch
- ⚡ No loading spinners on subsequent visits
- ⚡ Reduced server load

### 2. **User Experience**
- 😊 Smooth navigation
- 😊 No flickering/loading states
- 😊 Consistent data across session

### 3. **Network Efficiency**
- 📡 Only 1 API call per session
- 📡 Reduces bandwidth usage
- 📡 Works offline after first load

---

## 🔍 How to Verify Caching

### Method 1: Browser DevTools

1. Open **DevTools** → **Network** tab
2. Navigate to `/sets` page
3. ✅ See API call to `GET /api/v1/cards/sets`
4. Navigate away from the page
5. Navigate back to `/sets`
6. ❌ No new API call! (data served from cache)

### Method 2: Visual Indicator

The page shows a blue info box at the bottom:
```
📦 Session Cache Active
Sets data is cached for your entire session.
```

### Method 3: React Query DevTools (Optional)

Install React Query DevTools to see cache status:
```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

// In App.tsx
<ReactQueryDevtools initialIsOpen={false} />
```

---

## 📊 Caching Comparison

### Before (Default React Query)

```typescript
// Default behavior
{
  staleTime: 5 * 60 * 1000,    // 5 minutes
  gcTime: 10 * 60 * 1000,      // 10 minutes
  refetchOnMount: true,         // Refetch on mount
  refetchOnWindowFocus: false,
  refetchOnReconnect: true,
}
```

**Result:** Data refetches every 5 minutes and when component mounts

### After (Session-Long)

```typescript
// Sets-specific configuration
{
  staleTime: Infinity,          // Never stale
  gcTime: Infinity,             // Never garbage collected
  refetchOnMount: false,        // Don't refetch
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
}
```

**Result:** Data cached until page refresh

---

## 🔄 When Cache is Cleared

The cache will be cleared in these scenarios:

1. **Page Refresh** (F5 or Cmd+R)
   - User manually refreshes browser
   - Cache is cleared, new API call on next visit

2. **Browser Tab Closed**
   - User closes the tab/window
   - New session starts on reopen

3. **Manual Cache Invalidation**
   - When sets are loaded via admin page
   - `queryClient.invalidateQueries(['sets'])`

---

## 💡 Implementation Details

### SetBrowserPage Component

```typescript
// Fetch sets with session-long cache
const { data, isLoading, error, isFetching } = useSets({
  author: authorFilter || undefined,
  official: officialFilter,
});
```

### Features Implemented

✅ **Real API Call** - Fetches from `GET /api/v1/cards/sets`  
✅ **Loading State** - Shows spinner on first load  
✅ **Error Handling** - Displays error message with retry  
✅ **Filters** - Filter by author and official/community  
✅ **Empty State** - Shows message when no results  
✅ **Set Cards** - Beautiful card grid display  
✅ **Click Navigation** - Click to view set details  
✅ **Cache Indicator** - Shows when data is cached  

---

## 🎨 SetCard Component

Created a reusable `SetCard` component:

```typescript
<SetCard 
  set={cardSet} 
  onClick={(set) => navigate(`/sets/${set.author}/${set.setName}/${set.version}`)} 
/>
```

### Features:
- ✅ Gradient header with set name
- ✅ Author and description display
- ✅ Total cards count
- ✅ Version number
- ✅ Release date (formatted)
- ✅ Official badge
- ✅ Hover effects
- ✅ Keyboard accessible
- ✅ Click to view details

---

## 🧪 Testing the Cache

### Test Steps:

1. **Start the app:**
   ```bash
   cd app
   npm start
   ```

2. **Ensure backend is running:**
   ```bash
   # In another terminal
   cd backend
   npm start
   ```

3. **Open browser to:** `http://localhost:3001/sets`

4. **Verify API call:**
   - Open DevTools → Network tab
   - Should see: `GET http://localhost:3000/api/v1/cards/sets`
   - Status: `200 OK`

5. **Navigate away:**
   - Click "Home" in header
   - Then click "Browse Sets" again

6. **Verify cache:**
   - Check Network tab
   - ❌ No new API call!
   - Page loads instantly
   - Blue cache indicator shown

---

## 🔧 How to Invalidate Cache Manually

If you need to force a refresh (e.g., after loading new sets):

```typescript
import { queryClient } from '@/config/queryClient';

// Invalidate sets cache
queryClient.invalidateQueries({ queryKey: ['sets'] });

// Or refetch
queryClient.refetchQueries({ queryKey: ['sets'] });

// Or clear entirely
queryClient.removeQueries({ queryKey: ['sets'] });
```

### When to Invalidate:

✅ **After loading new sets** - `POST /cards/load`  
✅ **After deleting sets** (if endpoint exists)  
✅ **Manual refresh button** (if added)  
❌ **On page navigation** - NO (defeats purpose)  
❌ **On window focus** - NO (defeats purpose)  

---

## 📋 Other Endpoints (Future)

### Recommended Cache Strategies:

| Endpoint | Cache Duration | Reason |
|----------|---------------|--------|
| `GET /cards/sets` | ✅ **Infinity** | Rarely changes |
| `GET /cards/sets/:author/:set/v:ver` | **5 minutes** | Set cards rarely change |
| `GET /cards/:cardId` | **10 minutes** | Card details never change |
| `GET /cards/search` | **1 minute** | Results may vary |
| `POST /cards/load` | **No cache** | Mutation |

### Implementation Example:

```typescript
// For set cards (moderate cache)
queryClient.setQueryDefaults(['cards', 'set'], {
  staleTime: 5 * 60 * 1000,  // 5 minutes
  gcTime: 10 * 60 * 1000,    // 10 minutes
});

// For card details (long cache)
queryClient.setQueryDefaults(['cards'], {
  staleTime: 10 * 60 * 1000, // 10 minutes
  gcTime: 30 * 60 * 1000,    // 30 minutes
});

// For search (short cache)
queryClient.setQueryDefaults(['cards', 'search'], {
  staleTime: 1 * 60 * 1000,  // 1 minute
  gcTime: 5 * 60 * 1000,     // 5 minutes
});
```

---

## 🎯 Summary

### What We Implemented:

✅ **SetBrowserPage** - Full working page with API calls  
✅ **Session-Long Cache** - Data persists entire session  
✅ **SetCard Component** - Reusable set display card  
✅ **Filters** - Filter by author and type  
✅ **Loading/Error States** - Proper UX feedback  
✅ **Cache Indicator** - Shows when cached data is used  

### How It Works:

1. **First visit to `/sets`:** Makes API call, stores in cache
2. **Subsequent visits:** Uses cached data, NO API calls
3. **Filter changes:** Uses cached data, filters client-side
4. **Page refresh:** Cache cleared, new API call on next visit

### User Experience:

- ⚡ **Fast:** Instant loads after first visit
- 🎯 **Reliable:** Consistent data across session
- 💾 **Efficient:** Only 1 API call per session
- 😊 **Smooth:** No loading flickers

---

**The SetBrowserPage is now fully functional with session-long caching!** 🎉

