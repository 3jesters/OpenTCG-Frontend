/**
 * OpenTCG Frontend - API Client
 * Base HTTP client with error handling and type safety
 */

import axios, {
  AxiosInstance,
  AxiosError,
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_BASE_URL } from '../constants';
import { ApiError } from '../../types';
import { ApiQueryParams, ApiRequestBody } from '../types/common.types';
import { getAccessToken, getRefreshToken, updateTokens, clearTokens } from '../../features/auth/infrastructure/storage/tokenStorage';
import { API_ENDPOINTS } from '../constants';

/**
 * Custom error class for API errors
 */
export class ApiClientError extends Error {
  public data?: unknown; // Full error response data (for structured errors like ENERGY_SELECTION_REQUIRED)

  constructor(
    public statusCode: number,
    message: string,
    public error: string = 'ApiError',
    data?: unknown
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.data = data;
  }
}

/**
 * API Client class with generic HTTP methods
 */
export class ApiClient {
  private client: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor: Add auth token to requests
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = getAccessToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor: Handle token expiration and refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        // If 401 and haven't retried yet, try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = getRefreshToken();
            if (!refreshToken) {
              // No refresh token, clear everything and throw error
              clearTokens();
              throw new Error('Authentication required');
            }

            // Attempt to refresh token directly (avoid circular dependency)
            const refreshResponse = await axios.post<{
              accessToken: string;
              refreshToken: string;
            }>(
              `${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`,
              { refreshToken },
              {
                headers: {
                  'Content-Type': 'application/json',
                },
              }
            );
            updateTokens(
              refreshResponse.data.accessToken,
              refreshResponse.data.refreshToken
            );

            // Retry original request with new token
            const newToken = getAccessToken();
            if (newToken && originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, clear tokens
            clearTokens();
            // Redirect to login or handle error
            if (typeof window !== 'undefined') {
              // Only redirect in browser environment
              window.location.href = '/';
            }
            return Promise.reject(
              new Error('Session expired. Please log in again.')
            );
          }
        }

        return Promise.reject(
          this.handleError(
            error as AxiosError<ApiError & { requirement?: unknown; availableEnergy?: unknown }>
          )
        );
      }
    );
  }

  /**
   * Handle and transform API errors
   */
  private handleError(error: AxiosError<ApiError & { requirement?: unknown; availableEnergy?: unknown }>): ApiClientError {
    if (error.response) {
      // Server responded with error status
      const apiError = error.response.data;
      return new ApiClientError(
        apiError.statusCode || error.response.status,
        apiError.message || 'An error occurred',
        apiError.error || 'Unknown Error',
        error.response.data // Preserve full error data for structured errors
      );
    }

    if (error.request) {
      // Request was made but no response received (network error)
      return new ApiClientError(
        0,
        'Network error. Please check your connection.',
        'NetworkError'
      );
    }

    // Something else happened
    return new ApiClientError(
      500,
      error.message || 'An unexpected error occurred',
      'UnknownError'
    );
  }

  /**
   * Generic GET request
   */
  async get<T>(endpoint: string, params?: ApiQueryParams): Promise<T> {
    const config: AxiosRequestConfig = {};
    
    if (params) {
      // Filter out undefined values
      const filteredParams = Object.entries(params).reduce(
        (acc, [key, value]) => {
          if (value !== undefined && value !== null) {
            acc[key] = value;
          }
          return acc;
        },
        {} as ApiQueryParams
      );
      
      config.params = filteredParams;
    }

    const response = await this.client.get<T>(endpoint, config);
    return response.data;
  }

  /**
   * Generic POST request
   */
  async post<T>(endpoint: string, data?: ApiRequestBody): Promise<T> {
    const response = await this.client.post<T>(endpoint, data);
    return response.data;
  }

  /**
   * Generic PUT request
   */
  async put<T>(endpoint: string, data?: ApiRequestBody): Promise<T> {
    const response = await this.client.put<T>(endpoint, data);
    return response.data;
  }

  /**
   * Generic PATCH request
   */
  async patch<T>(endpoint: string, data?: ApiRequestBody): Promise<T> {
    const response = await this.client.patch<T>(endpoint, data);
    return response.data;
  }

  /**
   * Generic DELETE request
   */
  async delete<T>(endpoint: string, params?: ApiQueryParams): Promise<T> {
    const config: AxiosRequestConfig = {};
    
    if (params) {
      // Filter out undefined values
      const filteredParams = Object.entries(params).reduce(
        (acc, [key, value]) => {
          if (value !== undefined && value !== null) {
            acc[key] = value;
          }
          return acc;
        },
        {} as ApiQueryParams
      );
      
      config.params = filteredParams;
    }

    const response = await this.client.delete<T>(endpoint, config);
    return response.data;
  }
}

/**
 * Default API client instance
 */
export const apiClient = new ApiClient();

