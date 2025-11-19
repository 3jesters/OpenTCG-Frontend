/**
 * OpenTCG Frontend - Home Page
 */

import React from 'react';

export const HomePage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to OpenTCG
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Browse thousands of trading card game cards
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/sets" className="btn-primary">
            Browse Sets
          </a>
          <a href="/search" className="btn-secondary">
            Search Cards
          </a>
        </div>
      </div>
      
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Sets</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="card-base card-hover p-6">
            <h3 className="text-lg font-semibold mb-2">Pokemon Base Set</h3>
            <p className="text-gray-600 text-sm">102 Cards • 1999</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

