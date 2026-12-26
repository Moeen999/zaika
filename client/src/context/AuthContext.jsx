import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authAPI } from '../api/services.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'zaika_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // `initializing` hides protected routes until we know if a token is valid
  const [initializing, setInitializing] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  // Re-hydrate the session from a stored token on first load
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    authAPI
      .me()
      .then((r) => setUser(r.user))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setInitializing(false));
  }, []);

  const login = async (email, password) => {
    const r = await authAPI.login({ email, password });
    localStorage.setItem(TOKEN_KEY, r.token);
    setUser(r.user);
    return r.user;
  };

  const register = async (data) => {
    const r = await authAPI.register(data);
    localStorage.setItem(TOKEN_KEY, r.token);
    setUser(r.user);
    return r.user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, initializing, isAdmin: user?.role === 'admin', login, register, logout }),
    [user, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
