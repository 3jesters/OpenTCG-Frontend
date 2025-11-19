# OpenTCG Frontend - API Test Instructions

## 🧪 Testing API Connectivity

### Current Status: ❌ **API calls are NOT triggering**

**Why?** The page components are just placeholders. They don't actually use the React Query hooks to make API calls yet.

---

## ✅ What IS Set Up:

1. ✅ API Client (`apiClient.ts`) - Ready to make HTTP calls
2. ✅ React Query Hooks - All 5 hooks created and configured
3. ✅ API Service Functions - All endpoints wrapped
4. ✅ TypeScript Types - Complete type safety
5. ✅ Error Handling - Proper error transformation

## ❌ What's NOT Working:

1. ❌ **No components use the hooks yet**
2. ❌ **All pages are placeholders** with "coming soon" text
3. ❌ **Zero API calls being made**

---

## 🔧 Quick API Test

I've created a test page to verify the API setup works:

### Step 1: Start the Frontend

```bash
cd app
npm start
```

### Step 2: Visit the Test Page

Open your browser to:
```
http://localhost:3001/api-test
```

### Step 3: Run the Test

1. Click the **"Run API Test"** button
2. The page will attempt to call `GET /cards/sets?official=true`
3. You'll see one of three results:

#### ✅ Success (Backend is running)
```json
{
  "sets": [...],
  "total": 5
}
```
**This means:** API infrastructure is working! Ready to implement real components.

#### ❌ Network Error
```
Error: Network error. Please check your connection.
```
**This means:** Backend is not running on `http://localhost:3000`

**To fix:**
```bash
cd backend
npm start
```

#### ❌ 404 Not Found
```
Error: 404 - Not Found
```
**This means:** Backend is running but doesn't have the `/api/v1/cards/sets` endpoint yet.

---

## 🎯 Next Steps - Implement Real Components

Currently all page components are placeholders:

### 1. SearchPage (needs implementation)

**Current:**
```typescript
export const SearchPage = () => {
  return <p>Search functionality coming soon...</p>;
};
```

**Should be:**
```typescript
export const SearchPage = () => {
  const [query, setQuery] = useState('');
  const { data, isLoading } = useSearchCards({ query, limit: 20 });
  
  return (
    <div>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      {isLoading ? <Spinner /> : <CardGrid cards={data?.results} />}
    </div>
  );
};
```

---

### 2. SetBrowserPage (needs implementation)

**Current:**
```typescript
export const SetBrowserPage = () => {
  return <p>Sets browser coming soon...</p>;
};
```

**Should be:**
```typescript
export const SetBrowserPage = () => {
  const { data: sets, isLoading } = useSets();
  
  return (
    <div>
      {isLoading ? <Spinner /> : <SetGrid sets={sets?.sets} />}
    </div>
  );
};
```

---

### 3. CardDetailPage (needs implementation)

**Current:**
```typescript
export const CardDetailPage = () => {
  const { cardId } = useParams();
  return <p>Card ID: {cardId}</p>;
};
```

**Should be:**
```typescript
export const CardDetailPage = () => {
  const { cardId } = useParams();
  const { data: card, isLoading } = useCardDetail(cardId!);
  
  return (
    <div>
      {isLoading ? <Spinner /> : <CardDetailView card={card} />}
    </div>
  );
};
```

---

### 4. SetDetailPage (needs implementation)

**Current:**
```typescript
export const SetDetailPage = () => {
  return <p>Set details coming soon...</p>;
};
```

**Should be:**
```typescript
export const SetDetailPage = () => {
  const { author, setName, version } = useParams();
  const { data, isLoading } = useSetCards(author!, setName!, version!);
  
  return (
    <div>
      <h1>{data?.setInfo.setName}</h1>
      {isLoading ? <Spinner /> : <CardGrid cards={data?.cards} />}
    </div>
  );
};
```

---

### 5. HomePage (needs implementation)

**Current:**
```typescript
export const HomePage = () => {
  return (
    <div>
      <h1>Welcome to OpenTCG</h1>
      <div className="card-base">
        <h3>Pokemon Base Set</h3>
        <p>102 Cards • 1999</p>
      </div>
    </div>
  );
};
```

**Should be:**
```typescript
export const HomePage = () => {
  const { data: sets } = useSets({ official: true });
  const { data: featuredCards } = useSearchCards({ limit: 6 });
  
  return (
    <div>
      <h1>Welcome to OpenTCG</h1>
      <h2>Featured Sets</h2>
      <SetGrid sets={sets?.sets.slice(0, 3)} />
      
      <h2>Featured Cards</h2>
      <CardGrid cards={featuredCards?.results} />
    </div>
  );
};
```

---

## 📊 Summary

| Component | Status | Hook Used | API Endpoint |
|-----------|--------|-----------|--------------|
| SearchPage | ❌ Placeholder | `useSearchCards()` | `GET /cards/search` |
| SetBrowserPage | ❌ Placeholder | `useSets()` | `GET /cards/sets` |
| SetDetailPage | ❌ Placeholder | `useSetCards()` | `GET /cards/sets/:author/:set/v:ver` |
| CardDetailPage | ❌ Placeholder | `useCardDetail()` | `GET /cards/:cardId` |
| HomePage | ❌ Placeholder | Multiple | Multiple |
| LoadSetPage | ❌ Placeholder | `useLoadSets()` | `POST /cards/load` |

**API Test Page** | ✅ Implemented | `useSets()` | `GET /cards/sets` |

---

## 🚀 Want Me to Implement the Real Components?

I can implement all the working pages with:
- ✅ Real API calls using the hooks
- ✅ Loading states
- ✅ Error handling
- ✅ Card/Set display components
- ✅ Search with debouncing
- ✅ Filters and pagination
- ✅ Responsive design
- ✅ Proper routing

Just let me know and I'll build out the full working application!

---

## 🧪 Test Checklist

Before implementing components, verify:

- [ ] Backend is running on `http://localhost:3000`
- [ ] Backend has these endpoints:
  - [ ] `GET /api/v1/cards/sets`
  - [ ] `GET /api/v1/cards/search`
  - [ ] `GET /api/v1/cards/:cardId`
  - [ ] `GET /api/v1/cards/sets/:author/:set/v:ver`
  - [ ] `POST /api/v1/cards/load`
- [ ] CORS is enabled for `http://localhost:3001`
- [ ] Test page works: `http://localhost:3001/api-test`

Once the test page shows ✅ success, the components can be implemented!

