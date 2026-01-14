/**
 * OpenTCG Frontend - Environment Utilities
 * Utilities for detecting environment and configuration
 */

/**
 * Check if running in Docker container
 */
export const isDocker = (): boolean => {
  // Check for Docker-specific environment indicators
  return !!(
    process.env.REACT_APP_DOCKER === 'true' ||
    process.env.DOCKER_CONTAINER === 'true' ||
    // Check if running in containerized environment
    (typeof window !== 'undefined' && 
     window.location.hostname !== 'localhost' && 
     window.location.hostname !== '127.0.0.1' &&
     !window.location.hostname.includes('.local'))
  );
};

/**
 * Check if running in local development (not Docker)
 */
export const isLocalDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development' && !isDocker();
};

/**
 * Check if running in production environment
 */
export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};
