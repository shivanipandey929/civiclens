import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { DEMO_CREDENTIALS } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('civiclens_token') || null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('civiclens_token')));
  const [sessionError, setSessionError] = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem('civiclens_token');
    setToken(null);
    setUser(null);
    setSessionError(null);
  }, []);

  const restoreSession = useCallback(async () => {
    const storedToken = localStorage.getItem('civiclens_token');
    if (!storedToken) {
      setToken(null);
      setUser(null);
      setSessionError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setSessionError(null);

    try {
      const res = await api.get('/api/auth/me');
      if (res.data?.success && res.data.user) {
        setToken(storedToken);
        setUser(res.data.user);
        setSessionError(null);
      } else {
        // Unexpected non-401 payload: do not aggressively drop unless 401
        setSessionError('Unable to verify session payload.');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        // Only treat user as guest after /auth/me fails with 401
        localStorage.removeItem('civiclens_token');
        setToken(null);
        setUser(null);
        setSessionError(null);
        setSessionExpired(true);
      } else {
        // Preserve session token on network / 5xx failures
        setSessionError(
          err.customMessage || 'Server unreachable while restoring session.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Restore session on initial app load BEFORE any route renders
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // Listen for 401 session expiry events from API interceptor during active session
  useEffect(() => {
    const handleSessionExpired = (e) => {
      if (!e.detail?.isInitialCheck) {
        setToken(null);
        setUser(null);
        setSessionError(null);
        setSessionExpired(true);
      }
    };

    window.addEventListener('civiclens:session-expired', handleSessionExpired);
    return () => window.removeEventListener('civiclens:session-expired', handleSessionExpired);
  }, []);

  const clearSessionExpired = useCallback(() => {
    setSessionExpired(false);
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/api/auth/login', { email, password });
    if (res.data.success) {
      const { token: newToken, user: userData } = res.data;
      localStorage.setItem('civiclens_token', newToken);
      setToken(newToken);
      setUser(userData);
      setSessionError(null);
      setSessionExpired(false);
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
      setSessionError(null);
      setSessionExpired(false);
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

  const sendPhoneOtp = async (phone) => {
    const res = await api.post('/api/auth/send-phone-otp', { phone });
    return res.data;
  };

  const verifyPhoneOtp = async (otp) => {
    const res = await api.post('/api/auth/verify-phone-otp', { otp });
    if (res.data?.success && res.data.user) {
      setUser(res.data.user);
    }
    return res.data;
  };

  const quickDemoLogin = async (role = 'citizen') => {
    const creds = DEMO_CREDENTIALS[role] || DEMO_CREDENTIALS.citizen;
    return login(creds.email, creds.password);
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isField: user?.role === 'field',
    isStaff: user?.role === 'admin' || user?.role === 'field',
    loading,
    sessionError,
    sessionExpired,
    clearSessionExpired,
    retrySession: restoreSession,
    login,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    updateProfile,
    changePassword,
    sendPhoneOtp,
    verifyPhoneOtp,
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
