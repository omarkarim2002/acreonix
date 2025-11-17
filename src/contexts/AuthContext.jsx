/* eslint-disable react-refresh/only-export-components, react/prop-types */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { 
  login as apiLogin, 
  register as apiRegister, 
  me as apiMe, 
  logout as apiLogout,
  changePassword as apiChangePassword,
  forgotPassword as apiForgotPassword,
  resetPassword as apiResetPassword 
} from '../api/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('auth_token'));
  const [loading, setLoading] = useState(!!token);
  const [error, setError] = useState(null);

  // Fetch current user if token exists
  useEffect(() => {
    let active = true;
    async function fetchMe() {
      if (!token) return;
      setLoading(true);
      try {
        const data = await apiMe();
        if (active) setUser(data);
      } catch (e) {
        console.warn('Auth me failed', e);
        if (active) {
          setUser(null);
          setToken(null);
          localStorage.removeItem('auth_token');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchMe();
    return () => { active = false; };
  }, [token]);

  const login = useCallback(async (email, password) => {
    setError(null);
    const data = await apiLogin({ email, password });
    setToken(data.token);
    localStorage.setItem('auth_token', data.token);
    setUser({ id: data.id, email: data.email, full_name: data.full_name, role: data.role });
    return data;
  }, []);

  const register = useCallback(async ({ email, password, full_name }) => {
    setError(null);
    const data = await apiRegister({ email, password, full_name });
    setToken(data.token);
    localStorage.setItem('auth_token', data.token);
    setUser({ id: data.id, email: data.email, full_name: data.full_name, role: data.role });
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch (err) {
      // swallow logout errors; token removal proceeds regardless
      console.debug('Logout error ignored:', err);
    }
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
  }, []);

  const changePassword = useCallback(async ({ current_password, new_password }) => {
    setError(null);
    return apiChangePassword({ current_password, new_password });
  }, []);

  const forgotPassword = useCallback(async ({ email }) => {
    setError(null);
    return apiForgotPassword({ email });
  }, []);

  const resetPassword = useCallback(async ({ token, new_password }) => {
    setError(null);
    return apiResetPassword({ token, new_password });
  }, []);

  const value = {
    user,
    token,
    loading,
    error,
    isAuthenticated: !!user && !!token,
    login,
    register,
    logout,
    changePassword,
    forgotPassword,
    resetPassword,
    setError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
