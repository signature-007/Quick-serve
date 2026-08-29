import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [shopOwner, setShopOwner] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem('qs_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const profile = await authApi.me();
      setShopOwner(profile);
    } catch {
      localStorage.removeItem('qs_token');
      setShopOwner(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const login = async (email, password) => {
    const data = await authApi.login({ email, password });
    localStorage.setItem('qs_token', data.token);
    setShopOwner(data.shop_owner);
    await loadProfile();
    return data;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem('qs_token', data.token);
    await loadProfile();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('qs_token');
    setShopOwner(null);
  };

  return (
    <AuthContext.Provider value={{ shopOwner, loading, login, register, logout, refresh: loadProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
