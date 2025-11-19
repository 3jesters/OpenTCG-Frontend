/**
 * OpenTCG Frontend - Search Page
 */

import React from 'react';

export const SearchPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Search Cards</h1>
      <div className="mb-6">
        <input
          type="search"
          placeholder="Search for cards..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>
      <p className="text-gray-600">Search functionality coming soon...</p>
    </div>
  );
};

export default SearchPage;

