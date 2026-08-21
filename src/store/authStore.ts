import { create } from 'zustand';
import { AuthUser } from '../types/auth';
import { authApi } from '../api/authApi';
import { getAccessToken, getRefreshToken, setAccessToken, setRefreshToken, clearTokens } from '../api/client';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  error: string | null;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  checkAuthSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  error: null,

  login: async (username: string, password: string, rememberMe: boolean = true) => {
    set({ error: null });
    try {
      const { user } = await authApi.login(username, password, rememberMe);
      set({ user, isAuthenticated: true, error: null });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Invalid credentials';
      set({ error: message, isAuthenticated: false, user: null });
      throw err;
    }
  },

  logout: () => {
    authApi.logout();
    set({ user: null, isAuthenticated: false, error: null });
  },

  checkAuthSession: async () => {
    set({ isInitializing: true });
    const refreshToken = getRefreshToken();
    const accessToken = getAccessToken();

    if (!refreshToken && !accessToken) {
      set({ user: null, isAuthenticated: false, isInitializing: false });
      return;
    }

    try {
      // Refresh token if needed or retrieve profile
      let tokenToUse = accessToken;
      if (!tokenToUse && refreshToken) {
        const refreshed = await authApi.refreshToken();
        tokenToUse = refreshed.accessToken;
      }

      if (tokenToUse) {
        setAccessToken(tokenToUse);
        if (refreshToken) setRefreshToken(refreshToken);
        const user = await authApi.getCurrentUser();
        set({ user, isAuthenticated: true, isInitializing: false });
      } else {
        clearTokens();
        set({ user: null, isAuthenticated: false, isInitializing: false });
      }
    } catch {
      clearTokens();
      set({ user: null, isAuthenticated: false, isInitializing: false });
    }
  },
}));
