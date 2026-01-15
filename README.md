# OpenTCG Frontend

An open-source React TypeScript frontend application for browsing and searching trading card game (TCG) cards. Built with clean architecture principles and best practices.

> **⚠️ LEGAL DISCLAIMER**: This is an educational fan project based on Pokémon TCG. This project contains references to Pokémon characters, names, and game mechanics which are the intellectual property of Nintendo, The Pokémon Company, and Game Freak. This project is **not affiliated with, endorsed by, or associated with** Nintendo, The Pokémon Company, or Game Freak. All Pokémon-related trademarks and copyrights are the property of their respective owners. This project is intended for **educational and non-commercial purposes only**.

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/3jesters/OpenTCG-Frontend.git
cd OpenTCG-Frontend/app

# Install dependencies
npm install --legacy-peer-deps

# Set up environment variables
cp .env.example .env.local

# Start the development server
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000)

## 📁 Repository Structure

```
OpenTCG-Frontend/
├── app/                    # Main React application
│   ├── src/               # Source code
│   ├── public/           # Public assets
│   ├── package.json       # Dependencies
│   └── README.md         # Detailed setup instructions
├── docs/                  # Documentation
│   ├── ARCHITECTURE.md   # Architecture overview
│   └── implementation/   # Implementation guides
├── CODE_OF_CONDUCT.md    # Code of conduct
├── CONTRIBUTING.md       # Contribution guidelines
└── LICENSE               # MIT License
```

## 📖 Documentation

- **[Detailed Setup Guide](./app/README.md)** - Complete installation and development instructions
- **[Architecture Documentation](./docs/ARCHITECTURE.md)** - Project architecture and design principles
- **[Contributing Guidelines](./CONTRIBUTING.md)** - How to contribute to this project
- **[Code of Conduct](./CODE_OF_CONDUCT.md)** - Community guidelines

## 🎯 Features

- **Browse Card Sets**: View and explore different TCG card sets
- **Search & Filter**: Search cards by name with advanced filtering options
- **Card Details**: View detailed information about individual cards
- **Responsive Design**: Mobile-first design that works on all devices
- **Type-Safe**: Built with TypeScript for enhanced developer experience
- **Modern Stack**: React 19, React Query, React Router, Zustand, Tailwind CSS

## 🏗️ Architecture

This project follows **Clean Architecture** principles with a feature-based structure:

- **Feature-Based Organization**: Code organized by domain features
- **Separation of Concerns**: Clear boundaries between UI, business logic, and data access
- **Type Safety**: Comprehensive TypeScript types for all entities
- **Testability**: All business logic is isolated and testable

See [ARCHITECTURE.md](./docs/ARCHITECTURE.md) for detailed architecture documentation.

## 🎨 Tech Stack

### Core
- **React 19** - UI library
- **TypeScript** - Type safety
- **React Router v7** - Client-side routing
- **@tanstack/react-query** - Server state management
- **Zustand** - Client state management
- **Axios** - HTTP client

### Styling
- **Tailwind CSS** - Utility-first CSS framework
- **CSS Modules** - Component-scoped styles

### Development
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Jest** - Testing framework
- **React Testing Library** - Component testing

## 📋 Prerequisites

- Node.js 18+ (currently using v23.11.0)
- npm 11+
- OpenTCG Backend API running on `http://localhost:3000`

## 🧪 Testing

```bash
cd app

# Run tests in watch mode
npm test

# Run tests with coverage
npm test -- --coverage
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guidelines](./CONTRIBUTING.md) before submitting pull requests.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes following our coding standards
4. Write tests for your changes
5. Commit with conventional commits: `git commit -m "feat: add new feature"`
6. Push to your fork: `git push origin feature/my-feature`
7. Open a Pull Request

## 📝 Available Scripts

All scripts are run from the `app/` directory:

```bash
cd app

npm start          # Start development server
npm build          # Build for production
npm test           # Run tests
npm run lint       # Lint code
npm run lint:fix   # Fix linting errors
npm run format     # Format code with Prettier
```

## 📚 Additional Resources

- [Detailed README](./app/README.md) - Complete setup and development guide
- [Architecture Documentation](./docs/ARCHITECTURE.md)
- [Contributing Guidelines](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)

## 🔧 Troubleshooting

### Common Issues

**TypeScript Errors**
```bash
cd app
rm -rf node_modules/.cache
```

**Dependency Issues**
```bash
cd app
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

**API Connection Issues**
1. Ensure backend is running on `http://localhost:3000`
2. Check `app/.env.local` has correct `REACT_APP_API_BASE_URL`
3. Check browser console for CORS errors

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

**Important**: The MIT License applies to the code and architecture of this project. Pokémon-related content (characters, names, artwork, game mechanics) remains the intellectual property of Nintendo, The Pokémon Company, and Game Freak. This project is for educational purposes only and is not intended for commercial use.

## 🙏 Acknowledgments

- Pokémon TCG rules and mechanics by The Pokémon Company
- Built with [React](https://react.dev/)
- Inspired by the Pokémon Trading Card Game

## 💬 Support

- 📫 **Issues**: [GitHub Issues](https://github.com/3jesters/OpenTCG-Frontend/issues)
- 📖 **Documentation**: See `docs/` folder and [app/README.md](./app/README.md)

---

**Made with ❤️ for the Pokémon TCG community**

**Happy Coding! 🎮✨**
