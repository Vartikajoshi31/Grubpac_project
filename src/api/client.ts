import { getItem, setItem, removeItem } from '../utils/storage';

const ACCESS_TOKEN_KEY = 'sprintdesk_access_token';
const REFRESH_TOKEN_KEY = 'sprintdesk_refresh_token';

// In-memory access token storage
let memoryAccessToken: string | null = null;

export const getAccessToken = (): string | null => {
  return memoryAccessToken || getItem<string>(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token: string | null): void => {
  memoryAccessToken = token;
  if (token) {
    setItem(ACCESS_TOKEN_KEY, token);
  } else {
    removeItem(ACCESS_TOKEN_KEY);
  }
};

export const getRefreshToken = (): string | null => {
  return getItem<string>(REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token: string | null, isRemembered: boolean = true): void => {
  if (token) {
    setItem(REFRESH_TOKEN_KEY, token, isRemembered ? 30 * 24 * 60 * 60 * 1000 : undefined);
  } else {
    removeItem(REFRESH_TOKEN_KEY);
  }
};

export const clearTokens = (): void => {
  memoryAccessToken = null;
  removeItem(ACCESS_TOKEN_KEY);
  removeItem(REFRESH_TOKEN_KEY);
};

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers,
  };

  let response = await fetch(url, config);

  // Handle 401 Unauthorized for token refresh retry logic
  if (response.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/refresh')) {
    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      throw new Error('Unauthorized: Session expired');
    }

    let newToken: string;

    if (!isRefreshing) {
      isRefreshing = true;
      try {
        const refreshResponse = await fetch('https://dummyjson.com/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            refreshToken,
            expiresInMins: 30,
          }),
        });

        if (!refreshResponse.ok) {
          throw new Error('Token refresh failed');
        }

        const data = await refreshResponse.json();
        newToken = data.accessToken || data.token;
        const newRefreshToken = data.refreshToken || refreshToken;

        setAccessToken(newToken);
        setRefreshToken(newRefreshToken);
        isRefreshing = false;
        onRefreshed(newToken);
      } catch (err) {
        isRefreshing = false;
        clearTokens();
        throw new Error('Unauthorized: Refresh failed');
      }
    } else {
      // Wait for ongoing refresh to complete
      newToken = await new Promise<string>((resolve) => {
        subscribeTokenRefresh((t) => resolve(t));
      });
    }

    headers['Authorization'] = `Bearer ${newToken}`;
    response = await fetch(url, { ...options, headers });
  }

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.message || errorMessage;
    } catch {
      // Use fallback error message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}
