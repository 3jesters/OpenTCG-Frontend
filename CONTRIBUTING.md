# Contributing to OpenTCG Frontend

Thank you for your interest in contributing to OpenTCG Frontend! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Code Style Guidelines](#code-style-guidelines)
- [Testing Requirements](#testing-requirements)
- [Commit Message Format](#commit-message-format)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)

## Code of Conduct

By participating in this project, you agree to abide by our Code of Conduct. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## Getting Started

### Prerequisites

- Node.js 18+ (we use v23.11.0)
- npm 11+
- Git
- OpenTCG Backend API (running on `http://localhost:3000`)

### Initial Setup

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub
   ```

2. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/OpenTCG-Frontend.git
   cd OpenTCG-Frontend/app
   ```

3. **Add upstream remote**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/OpenTCG-Frontend.git
   ```

4. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

5. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your backend URL if different from default
   ```

6. **Start development server**
   ```bash
   npm start
   ```

The app should now be running at [http://localhost:3001](http://localhost:3001).

## Development Workflow

### Before Starting Work

1. **Create a new branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/your-bug-fix
   ```

2. **Keep your branch up to date**
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

### While Working

- Write clean, readable code following our [Code Style Guidelines](#code-style-guidelines)
- Write tests for new features and bug fixes
- Run tests frequently: `npm test`
- Run linter: `npm run lint`
- Format code: `npm run format`

### Submitting Changes

1. **Commit your changes** (see [Commit Message Format](#commit-message-format))
2. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```
3. **Open a Pull Request** on GitHub

## Code Style Guidelines

### General Principles

This project follows **Clean Architecture** and React best practices. Please review [the project rules](app/README.md) for detailed architecture guidelines.

### TypeScript

- Use TypeScript for all new files
- Define explicit types for props, state, and return values
- Avoid `any` type - use `unknown` if type is truly unknown
- Use interfaces for object shapes, types for unions/intersections

### React Components

- **Always use functional components** with hooks
- Keep components small (max 150 lines)
- One component per file
- Extract business logic into custom hooks
- Use composition over inheritance

**Component structure:**
```typescript
// 1. Imports
import React, { useState, useEffect } from 'react';
import { ComponentProps } from './types';

// 2. Component definition
export const ComponentName: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // 3. Hooks
  const [state, setState] = useState<string>('');
  
  // 4. Event handlers
  const handleClick = () => {
    // logic
  };
  
  // 5. Effects
  useEffect(() => {
    // side effects
  }, []);
  
  // 6. Early returns
  if (!data) return null;
  
  // 7. Main render
  return (
    <div>Content</div>
  );
};
```

### File Organization

```
src/features/[feature-name]/
├── domain/          # Business logic & entities
├── application/     # Use cases & hooks
├── infrastructure/  # External integrations (API)
└── presentation/    # UI components
```

- Feature-specific code in `features/[feature-name]/`
- Shared/reusable code in `shared/`
- One component per file with co-located styles and tests

### Naming Conventions

- **Components**: PascalCase (`CardList`, `CardDetail`)
- **Files**: PascalCase for components, camelCase for utilities
- **Variables/Functions**: camelCase (`cardData`, `handleClick`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`, `MAX_CARDS`)
- **Custom Hooks**: start with "use" (`useCardSearch`, `useAuth`)
- **Boolean variables**: start with "is", "has", "should" (`isLoading`, `hasError`)

### Styling

- Use **CSS Modules** for component-specific styles
- Use **Tailwind CSS** utility classes
- No inline styles except for dynamic values
- Mobile-first responsive design

### Code Quality

Run these before committing:

```bash
npm run lint          # Check linting
npm run lint:fix      # Auto-fix linting issues
npm run format        # Format with Prettier
npm test              # Run tests
```

## Testing Requirements

### Test Coverage

- **Component tests**: Minimum 80% coverage
- **Hook tests**: 100% coverage (all business logic)
- **Utility functions**: 100% coverage

### Writing Tests

We use **React Testing Library** and **Jest**.

**Test behavior, not implementation:**

```typescript
// Good ✓
test('displays error message when login fails', async () => {
  const { getByRole, findByText } = render(<LoginForm />);
  const button = getByRole('button', { name: /login/i });
  
  fireEvent.click(button);
  
  expect(await findByText(/invalid credentials/i)).toBeInTheDocument();
});

// Bad ✗
test('sets error state to true', () => {
  const wrapper = shallow(<LoginForm />);
  wrapper.instance().setState({ error: true });
  expect(wrapper.state('error')).toBe(true);
});
```

**Use semantic queries:**
- `getByRole` - preferred
- `getByLabelText` - for form fields
- `getByText` - for non-interactive content
- Avoid `getByTestId` unless necessary

**Test accessibility:**
```typescript
expect(screen.getByRole('button')).toHaveAccessibleName('Submit');
```

### Running Tests

```bash
npm test                    # Watch mode
npm test -- --watchAll=false  # Run once
npm test -- --coverage      # With coverage report
```

## Commit Message Format

We follow **Conventional Commits** specification:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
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
feat(cards): add card search functionality
fix(deck): resolve card duplication issue
test(cards): add tests for CardList component
refactor(api): simplify error handling in cardService
docs(readme): update installation instructions
style(cards): update card layout spacing
chore(deps): update react to v19
```

### Scope

Use feature names as scope: `cards`, `decks`, `tournaments`, `matches`, `auth`

## Pull Request Process

### Before Submitting

Ensure your PR meets these requirements:

- [ ] Code follows style guidelines (`npm run lint` passes)
- [ ] Code is formatted (`npm run format` applied)
- [ ] All tests pass (`npm test -- --watchAll=false`)
- [ ] New features have tests
- [ ] No console.log statements (use proper error handling)
- [ ] TypeScript compiles without errors
- [ ] Documentation updated if needed
- [ ] Commit messages follow conventional commits format

### PR Title

Use conventional commit format:
```
feat(cards): add infinite scroll to card list
```

### PR Description Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
How has this been tested?

## Screenshots (if applicable)
Add screenshots for UI changes

## Checklist
- [ ] Tests pass
- [ ] Linting passes
- [ ] Documentation updated
```

### Review Process

1. At least one maintainer must approve your PR
2. All CI checks must pass
3. Address review feedback by pushing new commits
4. Once approved, a maintainer will merge your PR

### After Merge

1. Delete your feature branch
2. Pull latest changes from upstream
   ```bash
   git checkout main
   git pull upstream main
   ```

## Project Structure

```
app/
├── src/
│   ├── features/              # Feature modules
│   │   ├── cards/
│   │   │   ├── domain/        # Business logic
│   │   │   ├── application/   # Hooks & state
│   │   │   ├── infrastructure/# API services
│   │   │   └── presentation/  # UI components
│   │   ├── decks/
│   │   ├── tournaments/
│   │   └── auth/
│   ├── shared/                # Shared code
│   │   ├── components/        # Reusable components
│   │   ├── hooks/             # Shared hooks
│   │   ├── utils/             # Utility functions
│   │   ├── constants/         # App constants
│   │   └── types/             # Shared types
│   ├── assets/                # Images, fonts, icons
│   ├── styles/                # Global styles
│   └── config/                # App configuration
├── public/                    # Static assets
├── docs/                      # Documentation
└── README.md
```

## Questions or Need Help?

- **Documentation**: Check [app/README.md](app/README.md) for detailed docs
- **Issues**: Search [existing issues](https://github.com/OWNER/OpenTCG-Frontend/issues) or create a new one
- **Discussions**: Use [GitHub Discussions](https://github.com/OWNER/OpenTCG-Frontend/discussions) for questions

## License

By contributing to OpenTCG Frontend, you agree that your contributions will be licensed under the MIT License with educational use disclaimer. See [LICENSE](LICENSE) for details.

---

**Thank you for contributing to OpenTCG Frontend!** 🎮✨
