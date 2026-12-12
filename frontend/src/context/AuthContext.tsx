import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ApiError, authApi, refreshAccessToken, SESSION_EXPIRED_EVENT, tokens, type OAuth2LoginPayload } from '../lib/api';
import type { AuthResponse, RegisterInput, UserSummary } from '../lib/types';

interface AuthContextValue {
  user: UserSummary | null;
  /** True until the stored session has been verified with the backend. */
  initializing: boolean;
  isAuthenticated: boolean;
  isCandidate: boolean;
  isRecruiter: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<UserSummary>;
  register: (input: RegisterInput) => Promise<UserSummary>;
  loginWithOAuth2: (
    provider: 'google' | 'linkedin',
    payload?: OAuth2LoginPayload
  ) => Promise<UserSummary>;
  logout: () => Promise<void>;
  setUserSession: (res: AuthResponse) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [initializing, setInitializing] = useState(true);

  // Restore the session from a stored token (refresh happens inside the API client).
  useEffect(() => {
    let active = true;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const restore = async (attempt = 0) => {
      if (!tokens.access && tokens.refresh) {
        await refreshAccessToken();
      }
      if (!tokens.access) {
        if (active) setInitializing(false);
        return;
      }
      try {
        const u = await authApi.me();
        if (active) {
          setUser(u);
          setInitializing(false);
        }
      } catch (err) {
        const status = err instanceof ApiError ? err.status : 0;
        // Only clear tokens when authentication is genuinely rejected (401/403).
        // Transient network / backend restart errors (0, 502, 503, 504) keep tokens intact and retry once.
        if (status === 401 || status === 403) {
          tokens.clear();
          if (active) {
            setUser(null);
            setInitializing(false);
          }
        } else if (attempt < 2 && active) {
          retryTimer = setTimeout(() => {
            void restore(attempt + 1);
          }, 2000);
        } else if (active) {
          setInitializing(false);
        }
      }
    };

    void restore();
    return () => {
      active = false;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email.trim(), password);
    tokens.set(res);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await authApi.register(input);
    tokens.set(res);
    setUser(res.user);
    return res.user;
  }, []);

  const loginWithOAuth2 = useCallback(
    async (
      provider: 'google' | 'linkedin',
      payload?: OAuth2LoginPayload
    ) => {
      const res = await authApi.oauth2(provider, payload);
      tokens.set(res);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    const refreshToken = tokens.refresh;
    tokens.clear();
    setUser(null);
    await authApi.logout(refreshToken);
  }, []);

  const setUserSession = useCallback((res: AuthResponse) => {
    tokens.set(res);
    setUser(res.user);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const roles = user?.roles ?? [];
    return {
      user,
      initializing,
      isAuthenticated: !!user,
      isCandidate: roles.includes('ROLE_CANDIDATE'),
      isRecruiter: roles.includes('ROLE_RECRUITER'),
      isAdmin: roles.includes('ROLE_ADMIN'),
      login,
      register,
      loginWithOAuth2,
      logout,
      setUserSession,
    };
  }, [user, initializing, login, register, loginWithOAuth2, logout, setUserSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}