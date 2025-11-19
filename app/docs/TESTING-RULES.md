# OpenTCG Frontend - Testing Rules

## Core Testing Principle

**NEVER MOCK BUSINESS LOGIC. ONLY MOCK INFRASTRUCTURE.**

---

## Golden Rules

### 1. ✅ ALWAYS Test Real Business Logic

**DO:**
- Test actual functions, methods, and logic
- Call the real implementation
- Verify actual behavior and outputs
- Test business rules and domain logic directly

**DON'T:**
- Mock business logic functions
- Mock domain services
- Mock use cases
- Mock utility functions
- Mock formatters/validators/calculators

### Examples:

#### ✅ CORRECT - Testing Real Logic
```typescript
// ✅ Good: Testing actual formatter function
import { formatDate } from './formatters';

it('should format date correctly', () => {
  const result = formatDate('1999-01-09');
  expect(result).toContain('January');
  expect(result).toContain('1999');
});

// ✅ Good: Testing actual validator function
import { isValidCardId } from './validators';

it('should validate card ID format', () => {
  const result = isValidCardId('pokemon-base-set-v1.0-pikachu-25');
  expect(result).toBe(true);
});

// ✅ Good: Testing actual custom hook with mocked API
import { renderHook } from '@testing-library/react';
import { useSearchCards } from './useCards';
import * as cardsApi from '../../infrastructure/api/cardsApi';

jest.mock('../../infrastructure/api/cardsApi');

it('should fetch cards when query changes', async () => {
  // Mock the API (infrastructure), not the hook (business logic)
  cardsApi.searchCards.mockResolvedValue({ results: [mockCard], total: 1 });
  
  // Call the REAL hook
  const { result } = renderHook(() => useSearchCards({ query: 'Pikachu' }));
  
  await waitFor(() => {
    expect(result.current.data?.results).toHaveLength(1);
  });
});
```

#### ❌ INCORRECT - Mocking Business Logic
```typescript
// ❌ BAD: Mocking the business logic function itself
jest.mock('./formatters', () => ({
  formatDate: jest.fn(() => 'January 9, 1999'), // WRONG!
}));

it('should format date', () => {
  const result = formatDate('1999-01-09');
  expect(result).toBe('January 9, 1999'); // Testing the mock, not real logic!
});

// ❌ BAD: Mocking a custom hook (business logic)
jest.mock('./useCards', () => ({
  useSearchCards: jest.fn(() => ({ data: mockData, loading: false })),
}));

// ❌ BAD: Mocking domain service
jest.mock('./CardService', () => ({
  calculateCardValue: jest.fn(() => 100), // WRONG! Test the real calculation!
}));
```

---

## 2. ✅ Mock Only Infrastructure/External Dependencies

### What to Mock (Infrastructure Layer)

**ALWAYS mock these:**
- ✅ API calls (HTTP requests)
- ✅ Database queries
- ✅ External services (payment, auth, etc.)
- ✅ Browser APIs (localStorage, fetch, etc.)
- ✅ Third-party libraries (axios, firebase, etc.)
- ✅ File system operations
- ✅ Date/Time when testing time-sensitive logic (`Date.now()`, etc.)

### Examples:

```typescript
// ✅ Good: Mock API client (infrastructure)
import { apiClient } from '@/shared/api/apiClient';

jest.mock('@/shared/api/apiClient', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

// ✅ Good: Mock axios (external dependency)
import axios from 'axios';
jest.mock('axios');

// ✅ Good: Mock localStorage (browser API)
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock as any;

// ✅ Good: Mock Date for time-sensitive tests
jest.spyOn(Date, 'now').mockReturnValue(1234567890);
```

---

## 3. ✅ Test Behavior, Not Implementation

**Focus on WHAT, not HOW**

```typescript
// ✅ Good: Testing behavior
it('should display error message when card not found', async () => {
  apiClient.get.mockRejectedValue({ statusCode: 404 });
  
  render(<CardDetail cardId="invalid-id" />);
  
  expect(await screen.findByText(/card not found/i)).toBeInTheDocument();
});

// ❌ Bad: Testing implementation details
it('should set error state when API fails', () => {
  // Testing internal state instead of user-visible behavior
  expect(component.state.error).toBe(true);
});
```

---

## 4. ✅ Testing Hierarchy by Layer

### Domain Layer (Pure Business Logic)
**Test Coverage: 100%**
- NO mocks (pure functions)
- Test all business rules
- Test all edge cases
- Test validation logic

```typescript
// domain/entities/Card.ts
export class Card {
  getTotalPower(): number {
    return this.stats.hp + this.stats.attack + this.stats.defense;
  }
}

// domain/entities/Card.test.ts
it('should calculate total power correctly', () => {
  const card = new Card({ 
    stats: { hp: 60, attack: 50, defense: 40 } 
  });
  
  expect(card.getTotalPower()).toBe(150); // Testing REAL calculation
});
```

### Application Layer (Use Cases/Hooks)
**Test Coverage: 100%**
- Mock ONLY infrastructure (APIs)
- Test the REAL hook/use case logic
- Test all business flows

```typescript
// application/hooks/useCards.test.ts
import { renderHook } from '@testing-library/react';
import { useSearchCards } from './useCards';
import * as cardsApi from '../../infrastructure/api/cardsApi';

jest.mock('../../infrastructure/api/cardsApi'); // Mock API only

it('should filter out duplicates from API results', async () => {
  cardsApi.searchCards.mockResolvedValue({
    results: [mockCard, mockCard], // Duplicate data from API
  });
  
  // Test REAL hook logic
  const { result } = renderHook(() => useSearchCards({ query: 'test' }));
  
  await waitFor(() => {
    // Hook should filter duplicates (business logic)
    expect(result.current.data?.results).toHaveLength(1);
  });
});
```

### Infrastructure Layer (API Services)
**Test Coverage: 70-80%**
- Mock HTTP client (axios/fetch)
- Test error handling
- Test data transformation

```typescript
// infrastructure/api/cardsApi.test.ts
import { searchCards } from './cardsApi';
import { apiClient } from '@/shared/api/apiClient';

jest.mock('@/shared/api/apiClient'); // Mock HTTP client

it('should transform API response to domain model', async () => {
  apiClient.get.mockResolvedValue({
    data: [{ card_id: '123', hp: '60' }], // API format
  });
  
  const result = await searchCards({ query: 'test' });
  
  // Test REAL transformation logic
  expect(result.results[0]).toEqual({
    cardId: '123', // Transformed to camelCase
    hp: 60,        // Transformed to number
  });
});
```

### Presentation Layer (Components)
**Test Coverage: 70-80%**
- Mock data fetching hooks (application layer)
- Test REAL rendering logic
- Test REAL event handlers
- Test user interactions

```typescript
// presentation/components/CardItem.test.tsx
import { render, screen } from '@testing-library/react';
import { CardItem } from './CardItem';

it('should display card name and HP', () => {
  const mockCard = {
    name: 'Pikachu',
    hp: 60,
    imageUrl: 'test.png',
  };
  
  // No mocks needed - testing REAL rendering
  render(<CardItem card={mockCard} />);
  
  expect(screen.getByText('Pikachu')).toBeInTheDocument();
  expect(screen.getByText('HP 60')).toBeInTheDocument();
});

it('should call onClick when card is clicked', async () => {
  const mockOnClick = jest.fn();
  render(<CardItem card={mockCard} onClick={mockOnClick} />);
  
  // Test REAL event handler
  await userEvent.click(screen.getByRole('article'));
  
  expect(mockOnClick).toHaveBeenCalledWith(mockCard.cardId);
});
```

---

## 5. ✅ Integration Test Examples

**Test real integration between layers:**

```typescript
// integration/cardSearch.integration.test.tsx
import { renderWithProviders } from '@/shared/utils/test-utils';
import { SearchPage } from '@/features/cards/presentation/pages/SearchPage';
import * as cardsApi from '@/features/cards/infrastructure/api/cardsApi';

jest.mock('@/features/cards/infrastructure/api/cardsApi'); // Only mock API

it('should search and display cards end-to-end', async () => {
  cardsApi.searchCards.mockResolvedValue({
    results: [mockCard1, mockCard2],
    total: 2,
  });
  
  // Render REAL page with REAL hooks and REAL components
  renderWithProviders(<SearchPage />);
  
  // User interaction with REAL components
  const searchInput = screen.getByRole('searchbox');
  await userEvent.type(searchInput, 'Pikachu');
  
  // Verify REAL rendering
  expect(await screen.findByText('Pikachu')).toBeInTheDocument();
  expect(screen.getByText('2 results')).toBeInTheDocument();
});
```

---

## 6. ❌ Anti-Patterns to Avoid

### Don't Mock What You're Testing
```typescript
// ❌ BAD
jest.mock('./formatters');
import { formatDate } from './formatters';

it('should format date', () => {
  // You're testing the mock, not the real function!
  expect(formatDate('2024-01-01')).toBeDefined();
});
```

### Don't Mock Business Logic to Make Tests Pass
```typescript
// ❌ BAD
jest.mock('./useCardCalculations', () => ({
  useCardCalculations: () => ({ value: 100 }), // Hardcoded mock
}));

it('should calculate card value', () => {
  // This test is useless - you're not testing real calculation!
  const { value } = useCardCalculations(mockCard);
  expect(value).toBe(100);
});

// ✅ GOOD
import { useCardCalculations } from './useCardCalculations';
// No mock - test the REAL calculation

it('should calculate card value based on rarity and stats', () => {
  const card = { rarity: 'RARE_HOLO', hp: 100, attack: 80 };
  const { value } = useCardCalculations(card);
  
  // Test the ACTUAL calculation logic
  expect(value).toBe(180); // hp + attack for rare holo
});
```

### Don't Mock to Avoid Async Complexity
```typescript
// ❌ BAD - Avoiding async by mocking
jest.mock('./useCards', () => ({
  useSearchCards: () => ({ data: mockData, loading: false }),
}));

// ✅ GOOD - Handle async properly
import { renderHook, waitFor } from '@testing-library/react';
import * as cardsApi from './cardsApi';

jest.mock('./cardsApi'); // Mock API, not the hook

it('should handle async search', async () => {
  cardsApi.searchCards.mockResolvedValue(mockData);
  
  const { result } = renderHook(() => useSearchCards({ query: 'test' }));
  
  expect(result.current.loading).toBe(true);
  
  await waitFor(() => {
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toEqual(mockData);
  });
});
```

---

## 7. ✅ Mock Checklist

Before mocking anything, ask:

1. **Is this business logic?** → ❌ Don't mock, test the real thing
2. **Is this a domain rule?** → ❌ Don't mock, test the real rule
3. **Is this a utility/helper?** → ❌ Don't mock, test the real function
4. **Is this an API call?** → ✅ Mock it
5. **Is this an external service?** → ✅ Mock it
6. **Is this a browser API?** → ✅ Mock it
7. **Is this a third-party library?** → ✅ Mock it

---

## 8. ✅ Test Quality Indicators

### Your tests are good if:
- ✅ They test actual behavior users will see
- ✅ They fail when business logic breaks
- ✅ They don't break when refactoring (changing HOW without changing WHAT)
- ✅ They use real functions and test real outputs
- ✅ They mock only at the infrastructure boundary

### Your tests are bad if:
- ❌ They pass even when business logic is broken
- ❌ They break when you refactor (change implementation)
- ❌ They test mocks instead of real code
- ❌ They have more mock setup than actual testing
- ❌ You can't understand what behavior they're testing

---

## 9. ✅ Example Test Suite Structure

```typescript
describe('CardService', () => {
  // Mock ONLY infrastructure
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchCards', () => {
    it('should return formatted cards when API succeeds', async () => {
      // Arrange: Mock API (infrastructure)
      apiClient.get.mockResolvedValue({ data: rawApiData });
      
      // Act: Call REAL service method
      const result = await cardService.searchCards('Pikachu');
      
      // Assert: Verify REAL business logic executed
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Pikachu');
      expect(result[0].type).toBe('POKEMON'); // Real transformation
    });

    it('should throw error when API fails', async () => {
      // Arrange
      apiClient.get.mockRejectedValue({ statusCode: 500 });
      
      // Act & Assert: Test REAL error handling
      await expect(cardService.searchCards('test')).rejects.toThrow('Server error');
    });

    it('should filter out invalid cards', async () => {
      // Arrange: API returns mix of valid and invalid data
      apiClient.get.mockResolvedValue({
        data: [validCard, { broken: 'data' }, validCard2],
      });
      
      // Act: REAL filtering logic
      const result = await cardService.searchCards('test');
      
      // Assert: Verify REAL business rule applied
      expect(result).toHaveLength(2); // Invalid card filtered out
    });
  });
});
```

---

## Summary

### The Golden Rule of Testing

> **Test the real business logic by calling actual functions. Only mock infrastructure dependencies like APIs, databases, and external services. If you're mocking a function you wrote, you're probably doing it wrong.**

### Remember:
- 🎯 **Business Logic = Test Real Implementation**
- 🔌 **Infrastructure = Mock External Dependencies**
- ✅ **Test Behavior, Not Implementation**
- 🚫 **Never Mock What You're Testing**

---

## Enforcement

**Code Review Checklist:**
- [ ] Are business logic functions mocked? → ❌ Reject
- [ ] Are domain entities mocked? → ❌ Reject
- [ ] Are custom hooks mocked in their own tests? → ❌ Reject
- [ ] Are only APIs/external services mocked? → ✅ Approve
- [ ] Do tests verify actual business behavior? → ✅ Approve

---

**"If you mock it, you don't test it. If you don't test it, it will break."**

