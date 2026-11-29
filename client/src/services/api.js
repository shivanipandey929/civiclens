import axios from 'axios';

// Determine base API URL: checks VITE_API_URL, then defaults to localhost:5000 for local dev
const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // In browser, default to backend server port 5000
  if (typeof window !== 'undefined') {
    return 'http://localhost:5000';
  }
  return '';
};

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
    // If server is not running or connection refused
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      error.customMessage =
        'Cannot reach the CivicLens API server at port 5000. Please ensure the backend is running with npm run dev.';
    } else if (error.code === 'ECONNABORTED') {
      error.customMessage = 'Request timed out. The server took too long to respond.';
    } else if (error.response?.data?.message) {
      error.customMessage = error.response.data.message;
    }

    if (error.response?.status === 401) {
      if (localStorage.getItem('civiclens_token')) {
        console.warn('Session expired or unauthorized. Clearing credentials.');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
