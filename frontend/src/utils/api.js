import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Flag to prevent multiple redirects
let isRedirecting = false;

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect to login if:
    // 1. We get a 401 on auth endpoints
    // 2. We haven't already started redirecting
    // 3. We're not already on the login page
    if (
      error.response?.status === 401 &&
      error.config?.url?.includes('/auth/status') &&
      !isRedirecting &&
      !window.location.pathname.includes('/login')
    ) {
      isRedirecting = true;
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export default api;
