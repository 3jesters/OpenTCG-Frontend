# Contributing to OpenTCG Frontend

Thank you for your interest in contributing to OpenTCG Frontend! This document provides guidelines and instructions for contributing to the project.

## 🎯 Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (we're currently using v23.11.0)
- npm 11+
- Git
- A code editor (VS Code recommended)

### Setting Up Your Development Environment

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub, then clone your fork
   git clone https://github.com/YOUR_USERNAME/OpenTCG-Frontend.git
   cd OpenTCG-Frontend/app
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example env file
   cp .env.example .env.local
   
   # Edit .env.local with your local backend URL if different
   # REACT_APP_API_BASE_URL=http://localhost:3000/api/v1
   ```

4. **Start the development server**
   ```bash
   npm start
   ```
   
   The app will open at http://localhost:3001

5. **Run tests**
   ```bash
   npm test
   ```

## 📝 Development Workflow

### 1. Create a Branch

Always create a new branch for your work:

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

Branch naming conventions:
- `feature/` - New features
- `fix/` - Bug fixes
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Test additions or improvements

### 2. Make Your Changes

- Follow the [code style guidelines](#code-style) below
- Write tests for your changes
- Keep commits focused and atomic
- Write clear commit messages (see [Commit Message Format](#commit-message-format))

### 3. Test Your Changes

Before submitting, ensure:

```bash
# Run all tests
npm test -- --watchAll=false

# Run linting
npm run lint

# Check code formatting
npm run format:check

# Build for production
npm run build
```

All checks should pass before submitting a PR.

### 4. Commit Your Changes

```bash
git add .
git commit -m "feat(cards): add card filtering functionality"
git push origin feature/your-feature-name
```

### 5. Submit a Pull Request

1. Go to the original repository on GitHub
2. Click "New Pull Request"
3. Select your fork and branch
4. Fill out the PR template with:
   - Clear description of changes
   - Related issue number (if applicable)
   - Screenshots (for UI changes)
   - Test results

## 💻 Code Style

### TypeScript/React Guidelines

- **Use functional components** with hooks (no class components)
- **Keep components small** (max 150 lines)
- **Extract business logic** into custom hooks
- **Use TypeScript** for all new files
- **Follow the architecture** (see [Architecture](#architecture))

### Component Structure

```typescript
// ComponentName.tsx
import React, { useState, useEffect } from 'react';
import styles from './ComponentName.module.css';

interface ComponentNameProps {
  title: string;
  onAction?: () => void;
}

/**
 * Brief description of what this component does
 */
export const ComponentName: React.FC<ComponentNameProps> = ({ 
  title, 
  onAction 
}) => {
  // 1. Hooks
  const [state, setState] = useState(null);
  
  // 2. Event handlers
  const handleClick = () => {
    onAction?.();
  };
  
  // 3. Effects
  useEffect(() => {
    // side effects
  }, []);
  
  // 4. Early returns
  if (!state) return null;
  
  // 5. Main render
  return (
    <div className="container">
      <h1>{title}</h1>
    </div>
  );
};
```

### Naming Conventions

- **Components**: PascalCase (`CardList`, `CardDetail`)
- **Files**: PascalCase for components (`CardList.tsx`), camelCase for utilities (`cardUtils.ts`)
- **Variables/Functions**: camelCase (`cardData`, `handleClick`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`, `MAX_CARDS`)
- **Custom Hooks**: start with "use" (`useCardSearch`, `useAuth`)
- **Boolean variables**: start with "is", "has", "should" (`isLoading`, `hasError`)

### Styling

- Use **Tailwind CSS** for utility classes
- Use **CSS Modules** for component-specific styles
- Use **CSS variables** for theming
- Mobile-first responsive design
- No inline styles except for dynamic values

### Testing

- Write tests for all business logic
- Use React Testing Library (not Enzyme)
- Test user behavior, not implementation
- Aim for 80%+ code coverage
- Use descriptive test names

Example test:

```typescript
describe('CardList', () => {
  it('should display cards when fetch succeeds', async () => {
    const mockCards = [
      { id: '1', name: 'Pikachu', type: 'pokemon' },
    ];
    cardService.getCards.mockResolvedValue(mockCards);
    
    render(<CardList />);
    
    await waitFor(() => {
      expect(screen.getByText('Pikachu')).toBeInTheDocument();
    });
  });
});
```

## 🏗️ Architecture

This project follows **Clean Architecture** principles with feature-based organization:

```
src/
├── features/              # Feature-based modules
│   └── cards/
│       ├── domain/        # Business logic & entities
│       ├── application/   # Use cases (hooks, state)
│       ├── infrastructure/# External integrations (API)
│       └── presentation/  # UI components
├── shared/               # Reusable code
│   ├── components/       # Shared UI components
│   ├── hooks/           # Shared hooks
│   ├── utils/           # Utility functions
│   ├── types/           # Shared types
│   └── api/             # Base API client
```

### Key Principles

1. **Separation of concerns**: UI, business logic, and data access are separated
2. **Dependency direction**: Outer layers depend on inner layers
3. **Feature-based**: Organize by domain feature, not technical type
4. **Testability**: All business logic is isolated and testable
5. **Type safety**: Comprehensive TypeScript types

## 📋 Commit Message Format

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `perf`: Performance improvements

### Examples

```bash
feat(cards): add card filtering by type
fix(deck): resolve duplicate card issue
test(cards): add tests for CardList component
refactor(api): simplify error handling
docs(readme): update setup instructions
style(cards): format code with prettier
```

## 🐛 Reporting Bugs

When reporting bugs, please include:

1. **Description**: Clear description of the issue
2. **Steps to reproduce**: Step-by-step instructions
3. **Expected behavior**: What should happen
4. **Actual behavior**: What actually happens
5. **Environment**: OS, Node version, browser
6. **Screenshots**: If applicable
7. **Error messages**: Console errors, stack traces

## 💡 Suggesting Features

When suggesting features:

1. **Use case**: Describe the problem/need
2. **Proposed solution**: How should it work?
3. **Alternatives**: Other approaches considered
4. **Mockups**: UI mockups if applicable

## 📚 Additional Resources

- [Project README](../app/README.md)
- [Architecture Guide](ARCHITECTURE.md)
- [API Documentation](../app/docs/API-DOCUMENTATION.md)
- [React Best Practices](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)

## ❓ Questions?

- Open an issue for questions
- Join our community discussions
- Check existing issues and PRs

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License with the educational use disclaimer for Pokémon-related content. See [LICENSE](../LICENSE) for details.

---

**Thank you for contributing to OpenTCG Frontend! 🎮✨**
