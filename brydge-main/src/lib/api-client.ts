import { env } from '@/config/env';
import { ApiResponse } from '@/types/api';

import { deleteCookie, getCookie, setCookie } from './cookies';

const ACCESS_TOKEN_KEY = 'access-token';
const REFRESH_TOKEN_KEY = 'refresh-token';

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  cookie?: string;
  params?: Record<string, string | number | boolean | undefined | null>;
  cache?: RequestCache;
  next?: NextFetchRequestConfig;
};

function buildUrlWithParams(
  url: string,
  params?: RequestOptions['params']
): string {
  const cleanedUrl = url
    .split('/')
    .filter((part) => part !== '')
    .join('/')
    .replace('/api//', '/api/')
    .replace(':/', '://');

  if (!params) return url;
  const filteredParams = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null
    )
  );
  if (Object.keys(filteredParams).length === 0) return cleanedUrl;
  const queryString = new URLSearchParams(
    filteredParams as Record<string, string>
  ).toString();
  return `${cleanedUrl}?${queryString}`;
}

const DEVICE_FINGERPRINT_KEY = 'device-fingerprint';

function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return '';

  let fp = localStorage.getItem(DEVICE_FINGERPRINT_KEY);
  if (!fp) {
    fp = crypto.randomUUID();
    localStorage.setItem(DEVICE_FINGERPRINT_KEY, fp);
  }
  return fp;
}

class ApiClient {
  private baseUrl: string;
  private unAuthCodes: number[];
  private accessToken: string | null;
  private refreshToken: string | null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    this.unAuthCodes = [401];

    if (typeof window !== 'undefined') {
      this.accessToken = getCookie(ACCESS_TOKEN_KEY) || null;
      this.refreshToken = getCookie(REFRESH_TOKEN_KEY) || null;
    } else {
      this.accessToken = null;
      this.refreshToken = null;
    }
  }

  private async getServerCookies() {
    if (typeof window !== 'undefined') return '';

    try {
      const { cookies } = await import('next/headers');
      const cookieStore = cookies();
      return (await cookieStore)
        .getAll()
        .map((c) => `${c.name}=${c.value}`)
        .join('; ');
    } catch (error) {
      console.error('Failed to access cookies:', error);
      return '';
    }
  }

  async request<T>(
    url: string,
    options: RequestOptions = {}
  ): Promise<ApiResponse<T>> {
    const {
      method = 'GET',
      headers = {},
      body,
      cookie,
      params,
      cache = 'no-store',
      next
    } = options;

    const fullUrl = buildUrlWithParams(`${this.baseUrl}${url}`, params);

    let cookieHeader = cookie;
    if (typeof window === 'undefined' && !cookie) {
      cookieHeader = await this.getServerCookies();
    }

    const isFormData = body instanceof FormData;
    const requestHeaders: HeadersInit = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      Accept: 'application/json',
      ...(this.accessToken
        ? { Authorization: `Bearer ${this.accessToken}` }
        : {}),
      'X-Device-Fingerprint': getDeviceFingerprint(),
      ...headers,
      ...(cookieHeader ? { Cookie: cookieHeader } : {})
    };

    const response = await fetch(fullUrl, {
      method,
      headers: requestHeaders,
      body: isFormData ? body : body ? JSON.stringify(body) : undefined,
      credentials: 'include',
      cache,
      next
    });

    if (this.unAuthCodes.includes(response.status)) {
      if (this.refreshToken) {
        const newTokens = await this.refreshAccessToken();
        if (newTokens) {
          this.accessToken = newTokens.data.access_token;
          this.refreshToken = newTokens.data.refresh_token;
          if (typeof window !== 'undefined') {
            setCookie(ACCESS_TOKEN_KEY, newTokens.data.access_token);
            setCookie(REFRESH_TOKEN_KEY, newTokens.data.refresh_token);
          }
          return this.request(url, options);
        } else {
          this.logout();
        }
      }

      const error = await response.json();
      this.handleAuthError(error);
    }

    if (!response.ok) {
      const error = await response.json();
      const errorMessage =
        error.message || response.statusText || 'Something went wrong.';

      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return {} as ApiResponse<T>;
    }

    return response.json();
  }

  private handleAuthError(error: any): never {
    const errorMessages: Record<string, string> = {
      E_INVALID_LOGIN: 'Invalid email or password.',
      E_INVALID_OTP: 'Invalid OTP.'
    };

    const message =
      errorMessages[error.error_code] ||
      'Authentication failed. Please log in again.';
    throw new Error(message);
  }

  private async refreshAccessToken(): Promise<any | undefined> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Device-Fingerprint': getDeviceFingerprint()
        },
        body: JSON.stringify({ refresh_token: this.refreshToken })
      });

      if (!response.ok) {
        let errorBody: any = null;
        let message = `Failed to refresh access token (${response.status})`;

        try {
          const text = await response.text();
          errorBody = text ? JSON.parse(text) : null;
          message = errorBody?.message ?? message;
        } catch {
          // body was not JSON (HTML / plain text / empty)
        }

        console.error('Token refresh failed:', response.status, errorBody);

        const error = new Error(message);
        (error as any).status = response.status;
        (error as any).data = errorBody;

        throw error;
      }

      const data: Tokens = await response.json();
      return data;
    } catch (error) {
      this.logout();
      console.error('Unable to re-authenticate user', error);
      return;
    }
  }

  logout(): void {
    this.accessToken = null;
    this.refreshToken = null;
    if (typeof window !== 'undefined') {
      deleteCookie(ACCESS_TOKEN_KEY);
      deleteCookie(REFRESH_TOKEN_KEY);
    }
  }
}

export const apiClient = new ApiClient(env.API_URL);

export const api = {
  get<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return apiClient.request<T>(url, { ...options, method: 'GET' });
  },
  post<T>(
    url: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return apiClient.request<T>(url, { ...options, method: 'POST', body });
  },
  put<T>(
    url: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return apiClient.request<T>(url, { ...options, method: 'PUT', body });
  },
  patch<T>(
    url: string,
    body?: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return apiClient.request<T>(url, { ...options, method: 'PATCH', body });
  },
  delete<T>(url: string, options?: RequestOptions): Promise<ApiResponse<T>> {
    return apiClient.request<T>(url, { ...options, method: 'DELETE' });
  }
};
