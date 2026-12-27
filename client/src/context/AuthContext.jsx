import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import api, { setAuthToken } from '../services/api.js';

const AuthContext = createContext({
  admin: null,
  loading: false,
  checked: false,
  isAuthenticated: false,
  login: async () => {},
  logout: async () => {},
  checkSession: async () => {},
});

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  const checkSession = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/auth/me');
      setAdmin(res.data?.data || null);
    } catch {
      setAuthToken('');
      setAdmin(null);
    } finally {
      setChecked(true);
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/admin/auth/login', { email, password });
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    setAdmin(res.data?.data || null);
    setChecked(true);
    return res.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/admin/auth/logout');
    } finally {
      setAuthToken('');
      setAdmin(null);
      setChecked(true);
    }
  }, []);

  const value = useMemo(
    () => ({
      admin,
      loading,
      checked,
      isAuthenticated: Boolean(admin),
      login,
      logout,
      checkSession,
    }),
    [admin, loading, checked, login, logout, checkSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
