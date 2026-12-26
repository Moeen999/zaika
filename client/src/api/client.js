import axios from 'axios';

/**
 * Single axios instance for the whole app.
 * - Dev: Vite proxies /api → http://localhost:5000 (see vite.config.js)
 * - Prod: Express serves the built app on the same origin
 */
const api = axios.create({ baseURL: '/api' });

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('zaika_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 mid-session means the token expired → send the user to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const url = err.config?.url || '';
    if (status === 401 && !url.startsWith('/auth/')) {
      localStorage.removeItem('zaika_token');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.assign(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      }
    }
    return Promise.reject(err);
  }
);

export default api;
