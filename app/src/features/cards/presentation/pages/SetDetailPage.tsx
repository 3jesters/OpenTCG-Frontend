/**
 * OpenTCG Frontend - Set Detail Page
 */

import React from 'react';
import { useParams } from 'react-router-dom';

export const SetDetailPage: React.FC = () => {
  const { author, setName, version } = useParams<{
    author: string;
    setName: string;
    version: string;
  }>();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        {decodeURIComponent(setName || '')}
      </h1>
      <p className="text-gray-600 mb-6">
        By {author} • Version {version}
      </p>
      <p className="text-gray-600">Set cards coming soon...</p>
    </div>
  );
};

export default SetDetailPage;

