import { apiFetch, setAccessToken, setRefreshToken, clearTokens, getRefreshToken } from './client';
import { AuthUser, LoginResponse, RefreshTokenResponse } from '../types/auth';

export const authApi = {
  async login(username: string, password: string, rememberMe: boolean = true): Promise<{ user: AuthUser; accessToken: string; refreshToken: string }> {
    const response = await apiFetch<LoginResponse>('https://dummyjson.com/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
        expiresInMins: 60,
      }),
    });

    const accessToken = response.accessToken;
    const refreshToken = response.refreshToken;

    setAccessToken(accessToken);
    setRefreshToken(refreshToken, rememberMe);

    const user: AuthUser = {
      id: response.id,
      username: response.username,
      email: response.email,
      firstName: response.firstName,
      lastName: response.lastName,
      gender: response.gender,
      image: response.image,
    };

    return { user, accessToken, refreshToken };
  },

  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const currentRefreshToken = getRefreshToken();
    if (!currentRefreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await apiFetch<RefreshTokenResponse>('https://dummyjson.com/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: currentRefreshToken,
        expiresInMins: 60,
      }),
    });

    setAccessToken(response.accessToken);
    setRefreshToken(response.refreshToken);

    return {
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
    };
  },

  async getCurrentUser(): Promise<AuthUser> {
    const response = await apiFetch<AuthUser>('https://dummyjson.com/auth/me', {
      method: 'GET',
    });
    return response;
  },

  logout(): void {
    clearTokens();
  },
};
