import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { CoolifyApiResponse, CoolifyApiError, CoolifyConfig } from '@/types/coolify';

class CoolifyApiService {
  private axiosInstance: AxiosInstance;
  private apiToken: string = '';
  private teamId?: number;

  constructor() {
    this.axiosInstance = axios.create({
      timeout: 30000, // 30 seconds timeout
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });
    this.setupInterceptors();
  }

  // Setup axios interceptors for logging and error handling
  private setupInterceptors() {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        console.log(`🌐 Making ${config.method?.toUpperCase()} request to:`, config.url);
        return config;
      },
      (error) => {
        console.error('💥 Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`📡 Response status: ${response.status} ${response.statusText}`);
        console.log('✅ API Success Response:', response.data);
        return response;
      },
      (error: AxiosError) => {
        console.error('❌ API Error Response:', error.response?.data);
        console.error('💥 Axios error:', error.message);

        const coolifyError: CoolifyApiError = {
          message: this.extractErrorMessage(error),
          errors: (error.response?.data as any)?.errors,
          status: error.response?.status,
        };

        return Promise.reject(coolifyError);
      }
    );
  }

  // Extract meaningful error message from axios error
  private extractErrorMessage(error: AxiosError<any>): string {
    const responseData = error.response?.data;

    // Check if response has a message
    if (responseData?.message) {
      return responseData.message;
    }

    // Check for validation errors
    if (responseData?.errors) {
      const firstError = Object.values(responseData.errors)[0];
      if (Array.isArray(firstError) && firstError.length > 0) {
        return firstError[0];
      }
    }

    // Handle specific HTTP status codes
    switch (error.response?.status) {
      case 404:
        return 'API endpoint not found. Please check your server URL and ensure Coolify API is enabled.';
      case 401:
        return 'Invalid API token. Please check your token and permissions.';
      case 403:
        return 'Access forbidden. Your API token may not have sufficient permissions.';
      case 422:
        return 'Validation error. Please check your input data.';
      case 500:
        return 'Server error. Please try again later or contact support.';
      default:
        break;
    }

    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      return 'Cannot connect to server. Please check your server URL and network connection.';
    }

    if (error.code === 'ECONNREFUSED') {
      return 'Connection refused. Please check if the server is running and accessible.';
    }

    if (error.code === 'TIMEOUT') {
      return 'Request timeout. Please check your network connection and try again.';
    }

    return error.message || 'An unknown error occurred';
  }

  // Initialize the service with Coolify server configuration
  initialize(config: CoolifyConfig): void {
    // Remove trailing slash from server URL if present
    const serverUrl = config.server_url.replace(/\/$/, '');
    const baseURL = `${serverUrl}/api/v1`;

    this.apiToken = config.api_token;
    this.teamId = config.team_id;

    // Update axios instance configuration
    this.axiosInstance.defaults.baseURL = baseURL;
    this.axiosInstance.defaults.headers.common['Content-Type'] = 'application/json';
    this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${this.apiToken}`;

    console.log('🔧 Coolify API service initialized with base URL:', baseURL);
  }

  // Check if the service is properly configured
  isConfigured(): boolean {
    return !!this.axiosInstance.defaults.baseURL && !!this.apiToken;
  }

  private async request<T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' = 'GET',
    data?: any
  ): Promise<CoolifyApiResponse<T>> {
    if (!this.isConfigured()) {
      throw new Error('Coolify API service not configured. Please call initialize() first.');
    }

    try {
      const response: AxiosResponse<any> = await this.axiosInstance.request({
        url: endpoint,
        method,
        data,
      });

      // Handle different response formats
      // Some endpoints return data directly, others wrap it in a data property
      if (response.data && typeof response.data === 'object' && 'data' in response.data) {
        // Response is wrapped: { data: T, message?: string, ... }
        return response.data;
      } else {
        // Response is direct: T
        return { data: response.data };
      }
    } catch (error) {
      // Error is already handled by the interceptor
      throw error;
    }
  }

  // HTTP Methods
  async get<T>(endpoint: string): Promise<CoolifyApiResponse<T>> {
    return this.request<T>(endpoint, 'GET');
  }

  async post<T>(endpoint: string, data?: any): Promise<CoolifyApiResponse<T>> {
    return this.request<T>(endpoint, 'POST', data);
  }

  async patch<T>(endpoint: string, data: any): Promise<CoolifyApiResponse<T>> {
    return this.request<T>(endpoint, 'PATCH', data);
  }

  async put<T>(endpoint: string, data: any): Promise<CoolifyApiResponse<T>> {
    return this.request<T>(endpoint, 'PUT', data);
  }

  async delete<T>(endpoint: string): Promise<CoolifyApiResponse<T>> {
    return this.request<T>(endpoint, 'DELETE');
  }

  // Utility method to test API connection
  async healthCheck(): Promise<CoolifyApiResponse<string>> {
    return this.get('/health');
  }

  // Utility method to get API version
  async getVersion(): Promise<CoolifyApiResponse<string>> {
    return this.get('/version');
  }

  // Debug method to test connection with detailed logging
  async testConnection(): Promise<{ success: boolean; details: any }> {
    try {
      console.log('🔍 Testing connection...');
      console.log('🔧 Base URL:', this.axiosInstance.defaults.baseURL);
      console.log('🔑 Has token:', !!this.apiToken);

      const healthResponse = await this.healthCheck();
      console.log('✅ Connection test successful:', healthResponse);

      return {
        success: true,
        details: {
          baseUrl: this.axiosInstance.defaults.baseURL,
          hasToken: !!this.apiToken,
          healthResponse,
        },
      };
    } catch (error: any) {
      console.error('❌ Connection test failed:', error);
      return {
        success: false,
        details: {
          baseUrl: this.axiosInstance.defaults.baseURL,
          hasToken: !!this.apiToken,
          error: error.message || error,
        },
      };
    }
  }
}

export const coolifyApi = new CoolifyApiService();
