import { describe, it, expect, beforeEach, vi } from 'vitest';
import { apiFetch, setAccessToken, setRefreshToken, getAccessToken, getRefreshToken, clearTokens } from '../api/client';

describe('Auth Interceptor & Client', () => {
  beforeEach(() => {
    clearTokens();
    vi.restoreAllMocks();
  });

  it('should store access and refresh tokens correctly', () => {
    setAccessToken('mock_access_token');
    setRefreshToken('mock_refresh_token');

    expect(getAccessToken()).toBe('mock_access_token');
    expect(getRefreshToken()).toBe('mock_refresh_token');
  });

  it('should clear tokens on logout', () => {
    setAccessToken('mock_access_token');
    setRefreshToken('mock_refresh_token');

    clearTokens();

    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
  });

  it('should attach Authorization header when accessToken exists', async () => {
    setAccessToken('valid_token_123');

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ success: true }), { status: 200 })
    );

    await apiFetch('https://api.example.com/test');

    expect(fetchSpy).toHaveBeenCalledWith('https://api.example.com/test', expect.objectContaining({
      headers: expect.objectContaining({
        Authorization: 'Bearer valid_token_123',
      }),
    }));
  });

  it('should attempt refresh token and retry on 401 response', async () => {
    setAccessToken('expired_token');
    setRefreshToken('valid_refresh_token');

    // First call returns 401, refresh call returns 200 with new token, retried call returns 200
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Expired' }), { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ accessToken: 'new_access_token', refreshToken: 'new_refresh_token' }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ data: 'success' }), { status: 200 }));

    const result = await apiFetch<{ data: string }>('https://api.example.com/data');

    expect(result).toEqual({ data: 'success' });
    expect(getAccessToken()).toBe('new_access_token');
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });
});
