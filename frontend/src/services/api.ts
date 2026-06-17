import axios from 'axios';
import { useAuthStore } from '@/store/auth.store';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('centracrm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const { logout } = useAuthStore.getState();

      localStorage.removeItem('centracrm_token');
      localStorage.removeItem('centracrm_user');
      logout();

      // If the server explicitly told us the SSO session was revoked,
      // redirect to the SSO logout page for a clear user-facing message.
      const code = error.response?.data?.code;
      if (code === 'SESSION_REVOKED' && typeof window !== 'undefined') {
        window.location.href = '/sso-logout';
      }
    } else if (error.response?.status === 403) {
      const message = error.response.data?.message || "You do not have permission to perform this action.";
      if (typeof window !== 'undefined') {
        const event = new CustomEvent('show-global-toast', {
          detail: { message, type: 'error' }
        });
        window.dispatchEvent(event);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
