/**
 * OpenTCG Frontend - useAuthMethod Hook
 * Hook to determine which authentication method to use based on environment
 */

import { useState, useEffect } from 'react';
import { isLocalDevelopment } from '../../../../shared/utils/envUtils';
import { checkGoogleOAuthAvailable } from '../../infrastructure/api/authApi';

export type AuthMethod = 'username' | 'google' | 'loading';

/**
 * Hook to determine authentication method
 * @returns AuthMethod - 'username', 'google', or 'loading'
 */
export const useAuthMethod = (): AuthMethod => {
  const [authMethod, setAuthMethod] = useState<AuthMethod>('loading');

  useEffect(() => {
    const determineAuthMethod = async () => {
      // 1. Explicit override via environment variable (highest priority)
      const envMethod = process.env.REACT_APP_AUTH_METHOD;
      if (envMethod === 'username') {
        setAuthMethod('username');
        return;
      }
      if (envMethod === 'google-oauth' || envMethod === 'google') {
        setAuthMethod('google');
        return;
      }

      // 2. Docker environment - use Google OAuth (if available)
      if (process.env.REACT_APP_DOCKER === 'true') {
        // Validate OAuth is available
        const available = await checkGoogleOAuthAvailable();
        setAuthMethod(available ? 'google' : 'username');
        if (!available) {
          console.warn('Docker environment detected but Google OAuth not available, falling back to username auth');
        }
        return;
      }

      // 3. Local development (not Docker) - use username
      if (isLocalDevelopment()) {
        setAuthMethod('username');
        return;
      }

      // 4. Production or other environments - check OAuth availability
      const oauthAvailable = await checkGoogleOAuthAvailable();
      setAuthMethod(oauthAvailable ? 'google' : 'username');
      if (!oauthAvailable) {
        console.warn('Google OAuth not configured, falling back to username auth');
      }
    };

    determineAuthMethod();
  }, []);

  return authMethod;
};
