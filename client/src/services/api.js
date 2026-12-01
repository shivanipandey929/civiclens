import axios from 'axios';

// Determine base API URL: checks VITE_API_URL, then defaults to localhost:5000 for local dev
const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  if (typeof window !== 'undefined') {
    return 'http://localhost:5000';
  }
  return '';
};

const AUTH_PUBLIC_ENDPOINTS = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email'
];

const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT Bearer Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('civiclens_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor for response and network error normalization
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      error.customMessage =
        'Cannot reach the CivicLens API server at port 5000. Please ensure the backend is running with npm run dev.';
    } else if (error.code === 'ECONNABORTED') {
      error.customMessage = 'Request timed out. The server took too long to respond.';
    } else if (error.response?.data?.message) {
      error.customMessage = error.response.data.message;
    }

    // Only treat 401 as session expiry / unauthorized (never clear session on 500 or network errors)
    const requestUrl = error.config?.url || '';
    const isPublicAuthRequest = AUTH_PUBLIC_ENDPOINTS.some((ep) => requestUrl.includes(ep));

    if (error.response?.status === 401 && !isPublicAuthRequest) {
      const hadToken = Boolean(localStorage.getItem('civiclens_token'));
      if (hadToken) {
        localStorage.removeItem('civiclens_token');
        window.dispatchEvent(
          new CustomEvent('civiclens:session-expired', {
            detail: { isInitialCheck: requestUrl.includes('/api/auth/me') }
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;
