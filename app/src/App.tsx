import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ROUTE_PATTERNS } from './shared/constants';
import {
  HomePage,
  SetBrowserPage,
  SetDetailPage,
  CardDetailPage,
  SearchPage,
  NotFoundPage,
  ApiTestPage,
} from './features/cards/presentation/pages';
import {
  TournamentListPage,
  TournamentDetailPage,
} from './features/tournaments/presentation/pages';
import { DeckDetailPage } from './features/decks/presentation/pages';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        {/* Header/Navigation - Fixed at top */}
        <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b border-gray-200">
          <div className="container mx-auto px-4 py-4">
            <nav className="flex items-center justify-between">
              <a href="/" className="text-2xl font-bold text-blue-600">
                OpenTCG
              </a>
              <div className="flex gap-4">
                <a href="/" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Home
                </a>
                <a href="/sets" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Browse Sets
                </a>
                <a href="/search" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Search
                </a>
                <a href="/tournaments" className="text-gray-700 hover:text-blue-600 transition-colors">
                  Tournaments
                </a>
              </div>
            </nav>
          </div>
        </header>

        {/* Main content - Padding top to account for fixed header */}
              <main className="pt-20 pb-8">
                <Routes>
                  <Route path={ROUTE_PATTERNS.HOME} element={<HomePage />} />
                  <Route path={ROUTE_PATTERNS.SETS} element={<SetBrowserPage />} />
                  <Route path={ROUTE_PATTERNS.SET_DETAIL} element={<SetDetailPage />} />
                  <Route path={ROUTE_PATTERNS.CARD_DETAIL} element={<CardDetailPage />} />
                  <Route path={ROUTE_PATTERNS.SEARCH} element={<SearchPage />} />
                  <Route path={ROUTE_PATTERNS.TOURNAMENTS} element={<TournamentListPage />} />
                  <Route path={ROUTE_PATTERNS.TOURNAMENT_DETAIL} element={<TournamentDetailPage />} />
                  <Route path={ROUTE_PATTERNS.DECK_DETAIL} element={<DeckDetailPage />} />
                  <Route path="/api-test" element={<ApiTestPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>

        {/* Footer can be added here */}
        <footer className="bg-white border-t border-gray-200 mt-auto">
          <div className="container mx-auto px-4 py-6 text-center text-gray-600 text-sm">
            <p>OpenTCG Frontend © 2024</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
