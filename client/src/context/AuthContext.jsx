import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { DEMO_CREDENTIALS } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('civiclens_token') || null);
  const [loading, setLoading] = useState(true);

  // Verify stored token on initial load
  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/api/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch (err) {
        console.warn('Session check failed or expired, clearing token.');
        logout();
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    if (res.data.success) {
      const { token: newToken, user: userData } = res.data;
      localStorage.setItem('civiclens_token', newToken);
      setToken(newToken);
      setUser(userData);
      return userData;
    }
    throw new Error(res.data.message || 'Login failed');
  };

  const register = async (userData) => {
    const res = await api.post('/api/auth/register', userData);
    if (res.data.success && res.data.token) {
      localStorage.setItem('civiclens_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const verifyEmail = async (verificationToken) => {
    const res = await api.post('/api/auth/verify-email', { token: verificationToken });
    if (res.data.success && res.data.token) {
      localStorage.setItem('civiclens_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const resendVerification = async (email) => {
    const res = await api.post('/api/auth/resend-verification', { email });
    return res.data;
  };

  const forgotPassword = async (email) => {
    const res = await api.post('/api/auth/forgot-password', { email });
    return res.data;
  };

  const resetPassword = async (resetToken, password) => {
    const res = await api.post('/api/auth/reset-password', { token: resetToken, password });
    if (res.data.success && res.data.token) {
      localStorage.setItem('civiclens_token', res.data.token);
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res.data;
  };

  const updateProfile = async (profileData) => {
    const res = await api.patch('/api/auth/profile', profileData);
    if (res.data.success) {
      setUser(res.data.user);
    }
    return res.data;
  };

  const changePassword = async (currentPassword, newPassword) => {
    const res = await api.patch('/api/auth/change-password', { currentPassword, newPassword });
    return res.data;
  };

  const quickDemoLogin = async (role = 'citizen') => {
    const creds = DEMO_CREDENTIALS[role] || DEMO_CREDENTIALS.citizen;
    return login(creds.email, creds.password);
  };

  const logout = () => {
    localStorage.removeItem('civiclens_token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isField: user?.role === 'field',
    isStaff: user?.role === 'admin' || user?.role === 'field',
    loading,
    login,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    updateProfile,
    changePassword,
    quickDemoLogin,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
