/**
 * OpenTCG Frontend - API Test Page
 * Quick test to verify API calls are working
 */

import React, { useState } from 'react';
import { useSets } from '../../application/hooks';

export const ApiTestPage: React.FC = () => {
  const [testEnabled, setTestEnabled] = useState(false);

  // Try to fetch sets when button is clicked
  const { data, isLoading, error, refetch } = useSets(
    { official: true },
    { enabled: testEnabled }
  );

  const handleTest = () => {
    setTestEnabled(true);
    refetch();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          🧪 API Connection Test
        </h1>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">
            Testing: GET /cards/sets
          </h2>
          <p className="text-blue-700 mb-4">
            Expected: <code className="bg-blue-100 px-2 py-1 rounded">
              http://localhost:3000/api/v1/cards/sets?official=true
            </code>
          </p>

          <button
            onClick={handleTest}
            disabled={isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? '🔄 Testing...' : '▶️ Run API Test'}
          </button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">
              ⏳ Loading...
            </h3>
            <p className="text-yellow-700">Making API call to backend...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              ❌ API Call Failed
            </h3>
            <p className="text-red-700 font-mono text-sm mb-4">
              {error.message}
            </p>
            
            <div className="bg-red-100 p-4 rounded mt-4">
              <h4 className="font-semibold text-red-900 mb-2">Possible Issues:</h4>
              <ul className="list-disc list-inside text-red-800 space-y-1">
                <li>Backend is not running on <code>http://localhost:3000</code></li>
                <li>CORS not configured on backend</li>
                <li>Backend endpoint doesn't exist yet</li>
                <li>Network connectivity issue</li>
              </ul>
            </div>

            <div className="bg-white p-4 rounded mt-4 border border-red-200">
              <h4 className="font-semibold text-gray-900 mb-2">To fix:</h4>
              <pre className="text-sm text-gray-700 bg-gray-50 p-2 rounded overflow-x-auto">
{`# Start the backend server:
cd backend
npm start

# Or update .env with correct URL:
REACT_APP_API_BASE_URL=http://your-backend-url/api/v1`}
              </pre>
            </div>
          </div>
        )}

        {/* Success State */}
        {data && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-green-900 mb-2">
              ✅ API Connection Successful!
            </h3>
            <p className="text-green-700 mb-4">
              Backend is responding correctly.
            </p>

            <div className="bg-white p-4 rounded border border-green-200">
              <h4 className="font-semibold text-gray-900 mb-2">Response Data:</h4>
              <pre className="text-sm text-gray-700 bg-gray-50 p-4 rounded overflow-x-auto">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>

            <div className="mt-4 p-4 bg-green-100 rounded">
              <h4 className="font-semibold text-green-900 mb-2">✅ What this means:</h4>
              <ul className="list-disc list-inside text-green-800 space-y-1">
                <li>API client is working correctly</li>
                <li>React Query hooks are functioning</li>
                <li>Backend connection is established</li>
                <li>Ready to implement real components!</li>
              </ul>
            </div>
          </div>
        )}

        {/* Instructions */}
        {!testEnabled && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              📋 Before Testing:
            </h3>
            <ol className="list-decimal list-inside text-gray-700 space-y-2">
              <li>Ensure backend is running on <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:3000</code></li>
              <li>Backend should have the <code className="bg-gray-200 px-2 py-1 rounded">GET /api/v1/cards/sets</code> endpoint</li>
              <li>CORS should be enabled for <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:3001</code></li>
              <li>Click "Run API Test" button above</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiTestPage;

