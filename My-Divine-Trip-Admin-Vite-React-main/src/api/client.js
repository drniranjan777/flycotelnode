import axios from 'axios';
import { clearSession, getToken } from './auth';

export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/v1';

// Folder the panel is served from: '' at the domain root, '/admin' under /admin/.
export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

const client = axios.create({ baseURL: API_URL });

client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '';
    const isAuthCall = error.config?.url?.startsWith('/auth/');
    const sessionExpired =
      !isAuthCall && (status === 401 || status === 403 || /jwt expired|invalid or expired token/i.test(message));
    if (sessionExpired) {
      clearSession();
      if (window.location.pathname !== `${BASE_PATH}/login`) {
        window.location.assign(`${BASE_PATH}/login?expired=1`);
      }
    }
    return Promise.reject(error);
  }
);

// Turns any axios/network error into a message that is safe to show to an admin.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Check that the backend is running.';
  }
  const message = error.response?.data?.message;
  if (typeof message === 'string' && message.trim()) {
    return message.replace(/^"(.+?)"/, '$1');
  }
  return fallback;
}

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('file', file);
  const response = await client.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  const url = response?.upload?.fileUrl;
  if (!url) throw new Error('Upload did not return a file URL');
  return url;
}

export default client;
