/**
 * OpenTCG Frontend - Card Detail Page
 */

import React from 'react';
import { useParams } from 'react-router-dom';

export const CardDetailPage: React.FC = () => {
  const { cardId } = useParams<{ cardId: string }>();

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => window.history.back()} className="btn-ghost mb-4">
        ← Back
      </button>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Card Detail</h1>
      <p className="text-gray-600">Card ID: {cardId}</p>
      <p className="text-gray-600 mt-2">Card details coming soon...</p>
    </div>
  );
};

export default CardDetailPage;

