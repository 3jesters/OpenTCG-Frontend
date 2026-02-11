# OpenTCG Frontend

An open-source React TypeScript frontend application for browsing and searching trading card game (TCG) cards. Built with clean architecture principles and best practices.

> **⚠️ LEGAL DISCLAIMER**: This is an educational fan project based on Pokémon TCG. This project contains references to Pokémon characters, names, and game mechanics which are the intellectual property of Nintendo, The Pokémon Company, and Game Freak. This project is **not affiliated with, endorsed by, or associated with** Nintendo, The Pokémon Company, or Game Freak. All Pokémon-related trademarks and copyrights are the property of their respective owners. This project is intended for **educational and non-commercial purposes only**.

## 🚀 Features

- **Browse Card Sets**: View and explore different TCG card sets
- **Search & Filter**: Search cards by name with advanced filtering options
- **Card Details**: View detailed information about individual cards
- **Responsive Design**: Mobile-first design that works on all devices
- **Type-Safe**: Built with TypeScript for enhanced developer experience
- **Modern Stack**: React 19, React Query, React Router, Zustand, Tailwind CSS

## 📋 Prerequisites

- Node.js 18+ (currently using v23.11.0)
- npm 11+
- OpenTCG Backend API running on `http://localhost:3000`

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/OpenTCG/OpenTCG-Frontend.git
   cd OpenTCG-Frontend/app
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up environment variables**
   
   Copy the example environment file and configure it:
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your settings (defaults work for local development).

4. **Start the development server**
   ```bash
   npm start
   ```

   The app will open at [http://localhost:3000](http://localhost:3000)

## 📝 Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests in watch mode
- `npm run lint` - Lint code with ESLint
- `npm run lint:fix` - Fix linting errors automatically
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

## 🏗️ Architecture

This project follows **Clean Architecture** principles with a feature-based structure:

```
src/
├── features/
│   └── cards/
│       ├── application/          # Business logic layer
│       │   ├── hooks/            # React Query hooks
│       │   └── state/            # Zustand stores
│       ├── infrastructure/       # External integrations
│       │   └── api/              # API services
│       └── presentation/         # UI layer
│           ├── components/       # React components
│           └── pages/            # Page components
├── shared/
│   ├── api/                      # Base API client
│   ├── components/               # Reusable components
│   ├── constants/                # App constants
│   ├── state/                    # Global stores
│   ├── types/                    # Shared types
│   └── utils/                    # Utility functions
├── assets/                       # Static assets
├── config/                       # App configuration
├── styles/                       # Global styles
└── types/                        # TypeScript types
```

### Key Design Principles

1. **Feature-Based Organization**: Code is organized by feature (e.g., cards), not by technical type
2. **Separation of Concerns**: Clear boundaries between UI, business logic, and data access
3. **Dependency Direction**: Outer layers depend on inner layers (presentation → application → infrastructure)
4. **Type Safety**: Comprehensive TypeScript types for all entities and APIs
5. **Testability**: All business logic is isolated and testable

## 🎨 Tech Stack

### Core
- **React 19** - UI library
- **TypeScript** - Type safety
- **React Router v6** - Client-side routing
- **@tanstack/react-query** - Server state management
- **Zustand** - Client state management
- **Axios** - HTTP client

### Styling
- **Tailwind CSS** - Utility-first CSS framework
- **CSS Modules** - Component-scoped styles
- **PostCSS** - CSS processing

### Development
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Jest** - Testing framework
- **React Testing Library** - Component testing

## 🔌 API Integration

The frontend connects to the OpenTCG Backend API:

**Base URL**: `http://localhost:3000/api/v1`

### Key Endpoints

```typescript
// Search cards
GET /cards/search?query=pikachu&cardType=POKEMON&limit=50

// Get card by ID (full details for one card)
GET /cards/:cardId   // cardId format: {author}-{setName}-v{version}-{cardName}--{cardNumber}

// Get cards from set
GET /cards/sets/:author/:setName/v:version

// List all sets
GET /cards/sets

// Load card sets (admin)
POST /cards/load
```

- [Get full details for one card](docs/GET-CARD-BY-ID.md) – `GET /cards/:cardId` (cardId format, response shape, 404)
- [API Documentation](../../docs/API.md) – complete API details

## 🎯 Key Features

### Type System

All entities are strongly typed:

```typescript
import { CardDetail, CardType, PokemonType, Rarity } from '@/types';

const card: CardDetail = {
  cardId: 'pokemon-base-set-v1.0-pikachu-25',
  name: 'Pikachu',
  cardType: CardType.POKEMON,
  pokemonType: PokemonType.LIGHTNING,
  rarity: Rarity.COMMON,
  hp: 60,
  // ... more properties
};
```

### Data Fetching with React Query

```typescript
import { useSearchCards } from '@/features/cards/application/hooks';

const { data, isLoading, error } = useSearchCards({
  query: 'Pikachu',
  cardType: CardType.POKEMON,
  limit: 50,
});
```

### State Management with Zustand

```typescript
import { useSearchStore } from '@/features/cards/application/state/searchStore';

const { filters, setFilters, clearFilters } = useSearchStore();
```

## 🧪 Testing

### Run Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm test -- --watchAll=false

# Run tests with coverage
npm test -- --coverage
```

### Test Structure

Tests are co-located with the code they test:

```
src/
├── shared/
│   └── utils/
│       ├── formatters.ts
│       ├── formatters.test.ts       # Unit tests
│       ├── validators.ts
│       └── validators.test.ts
```

### Test Utilities

Use the custom render function for testing components:

```typescript
import { renderWithProviders, createMockCard } from '@/shared/utils/test-utils';

test('renders card item', () => {
  const mockCard = createMockCard();
  const { getByText } = renderWithProviders(<CardItem card={mockCard} />);
  expect(getByText(mockCard.name)).toBeInTheDocument();
});
```

## 🎨 Styling

### Tailwind CSS

The project uses Tailwind CSS with custom configuration:

```typescript
// Custom type colors
<div className="bg-type-fire text-white">Fire Type</div>

// Custom rarity colors
<span className="text-rarity-rare-holo">Rare Holo</span>

// Responsive grid
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
```

### CSS Custom Properties

Global CSS variables are defined in `src/styles/variables.css`:

```css
:root {
  --color-type-fire: #f08030;
  --spacing-md: 1rem;
  --radius-lg: 0.75rem;
}
```

## 🚧 Development Guidelines

### Adding a New Feature

1. Create feature folder in `src/features/`
2. Add application layer (hooks, state)
3. Add infrastructure layer (API services)
4. Add presentation layer (components, pages)
5. Write tests for business logic
6. Update types if needed

### Code Style

- Use TypeScript for all new files
- Follow ESLint rules (run `npm run lint`)
- Format code with Prettier (run `npm run format`)
- Write tests for business logic (aim for 80%+ coverage)
- Use functional components with hooks
- Extract business logic into custom hooks

### Commit Conventions

```bash
feat(cards): add card search functionality
fix(api): resolve card fetch error
test(utils): add formatter tests
docs(readme): update installation instructions
style(cards): update card grid spacing
refactor(api): simplify error handling
```

## 🔧 Troubleshooting

### TypeScript Errors

```bash
# Clear TypeScript cache
rm -rf node_modules/.cache
```

### Dependency Issues

```bash
# Clean install
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### API Connection Issues

1. Ensure backend is running on `http://localhost:3000`
2. Check `.env.local` has correct `REACT_APP_API_BASE_URL`
3. Check browser console for CORS errors

## 📚 Additional Resources

- [OpenTCG Backend Repository](../../)
- [API Documentation](../../docs/API.md)
- [Frontend Application Guide](../../docs/FRONTEND-APP.md)
- [Component Guide](../../docs/COMPONENT-GUIDE.md)

## Contributing

Contributions are welcome! Please read our [Contributing Guidelines](../CONTRIBUTING.md) before submitting pull requests.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes following our coding standards
4. Write tests for your changes
5. Ensure all tests pass: `npm test`
6. Commit with conventional commits: `git commit -m "feat: add new feature"`
7. Push to your fork: `git push origin feature/my-feature`
8. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

**Important**: The MIT License applies to the code and architecture of this project. Pokémon-related content (characters, names, artwork, game mechanics) remains the intellectual property of Nintendo, The Pokémon Company, and Game Freak. This project is for educational purposes only and is not intended for commercial use.

## Acknowledgments

- Pokémon TCG rules and mechanics by The Pokémon Company
- Built with [React](https://react.dev/)
- Inspired by the Pokémon Trading Card Game

## Support

- 📫 **Issues**: [GitHub Issues](https://github.com/OpenTCG/OpenTCG-Frontend/issues)
- 📖 **Documentation**: See `docs/` folder
- 💬 **Discussions**: [GitHub Discussions](https://github.com/OpenTCG/OpenTCG-Frontend/discussions)

---

**Made with ❤️ for the Pokémon TCG community**

---

**Happy Coding! 🎮✨**
