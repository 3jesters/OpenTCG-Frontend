/**
 * OpenTCG Frontend - API Client
 * Base HTTP client with error handling and type safety
 */

import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '../constants';
import { ApiError } from '../../types';
import { ApiQueryParams, ApiRequestBody } from '../types/common.types';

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

    // Request interceptor
    this.client.interceptors.request.use(
      (config) => {
        // Add any auth tokens or custom headers here if needed
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        return Promise.reject(this.handleError(error));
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

