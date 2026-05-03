/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearStoredAuth,
  getStoredAuth,
  setStoredAuth,
} from '../api/client';
import { fetchMe, login as loginRequest, register as registerRequest } from '../api/auth';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => getStoredAuth());
  const [isCheckingAuth, setIsCheckingAuth] = useState(Boolean(getStoredAuth()?.access));

  const persistAuth = useCallback((nextAuth) => {
    setStoredAuth(nextAuth);
    setAuth(nextAuth);
  }, []);

  const logout = useCallback(() => {
    clearStoredAuth();
    setAuth(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      if (!getStoredAuth()?.access) {
        setIsCheckingAuth(false);
        return;
      }

      try {
        const user = await fetchMe();
        const storedAuth = getStoredAuth();
        if (isMounted && storedAuth) {
          persistAuth({ ...storedAuth, user });
        }
      } catch {
        if (isMounted) logout();
      } finally {
        if (isMounted) setIsCheckingAuth(false);
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [logout, persistAuth]);

  const login = useCallback(async (credentials) => {
    const nextAuth = await loginRequest(credentials);
    setAuth(nextAuth);
    return nextAuth;
  }, []);

  const register = useCallback(async (payload) => {
    const nextAuth = await registerRequest(payload);
    setAuth(nextAuth);
    return nextAuth;
  }, []);

  const value = useMemo(
    () => ({
      user: auth?.user || null,
      accessToken: auth?.access || '',
      refreshToken: auth?.refresh || '',
      isAuthenticated: Boolean(auth?.access),
      isCheckingAuth,
      login,
      register,
      logout,
    }),
    [auth, isCheckingAuth, login, logout, register],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};
