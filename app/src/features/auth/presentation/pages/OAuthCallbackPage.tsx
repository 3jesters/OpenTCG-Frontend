/**
 * OpenTCG Frontend - OAuth Callback Page
 * Handles Google OAuth callback and stores authentication tokens
 */

import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../application/hooks';

export const OAuthCallbackPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { handleOAuthCallback } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const processCallback = async () => {
      try {
        // Check for error in URL params (from OAuth provider)
        const oauthError = searchParams.get('error');
        if (oauthError) {
          setError(`OAuth error: ${oauthError}`);
          setLoading(false);
          // Redirect to home after 3 seconds
          setTimeout(() => navigate('/'), 3000);
          return;
        }

        // Handle OAuth callback (extracts tokens from URL hash)
        await handleOAuthCallback();
        
        // Clear the hash from URL for security (tokens are now stored)
        window.history.replaceState(null, '', window.location.pathname);
        
        // Get redirect destination from URL or default to home
        const redirectTo = searchParams.get('redirect') || '/';
        navigate(redirectTo);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Authentication failed';
        setError(errorMessage);
        setLoading(false);
        // Clear hash even on error
        window.history.replaceState(null, '', window.location.pathname);
        // Redirect to home after 3 seconds
        setTimeout(() => navigate('/'), 3000);
      }
    };

    processCallback();
  }, [searchParams, handleOAuthCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        {loading ? (
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Completing authentication...
            </h2>
            <p className="text-sm text-gray-600">
              Please wait while we sign you in.
            </p>
          </div>
        ) : error ? (
          <div className="text-center">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Authentication Failed
            </h2>
            <p className="text-sm text-red-600 mb-4">{error}</p>
            <p className="text-xs text-gray-500">
              Redirecting to home page...
            </p>
          </div>
        ) : (
          <div className="text-center">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-green-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Successfully authenticated!
            </h2>
            <p className="text-sm text-gray-600">Redirecting...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OAuthCallbackPage;
