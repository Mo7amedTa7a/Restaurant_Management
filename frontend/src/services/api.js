import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AUTH_EXEMPT_URLS = ['/auth/login', '/auth/admin-login', '/auth/verify-pin'];

/**
 * Centralized Axios client for all FOMO POS backend requests.
 * Automatically attaches stored auth token and handles expired JWT (401) cleanly.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthEndpoint = AUTH_EXEMPT_URLS.some((p) => url.includes(p));

    if (status === 401 && !isAuthEndpoint && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('fomo_pin_session');
      window.dispatchEvent(new CustomEvent('fomo:session-expired'));
    }

    return Promise.reject(error);
  }
);

export default api;
