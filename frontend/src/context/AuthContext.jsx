import { createContext, useContext, useEffect, useState } from 'react';
import {
  apiRequest,
  getAuthToken,
  setAuthToken,
} from '../services/api';

export const AuthContext = createContext(null);

function normalizeUser(rawUser) {
  if (!rawUser) return null;
  const normalizedId = rawUser.id || rawUser._id || null;
  return {
    ...rawUser,
    id: normalizedId,
    _id: rawUser._id || normalizedId,
    role: rawUser.role || 'user',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getAuthToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const savedToken = getAuthToken();

      if (!savedToken) {
        if (active) {
          setToken(null);
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await apiRequest('/auth/me', { auth: true });
        if (active) {
          setToken(savedToken);
          setUser(normalizeUser(data?.user || data));
        }
      } catch (err) {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          setAuthToken(null);
          setToken(null);
          setUser(null);
        } else {
          setToken(savedToken);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    const nextToken = data?.token;
    if (!nextToken) {
      throw new Error('لم يتم استلام رمز الدخول من الخادم');
    }

    const normalizedUser = normalizeUser(data?.user);
    setAuthToken(nextToken);
    setToken(nextToken);
    setUser(normalizedUser);

    return normalizedUser;
  };

  const register = async (name, email, password) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });

    const nextToken = data?.token;
    const normalizedUser = normalizeUser(data?.user);

    if (nextToken) {
      setAuthToken(nextToken);
      setToken(nextToken);
      setUser(normalizedUser);
    }

    return { ...data, user: normalizedUser, token: nextToken };
  };

  const logout = () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(token && user),
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
