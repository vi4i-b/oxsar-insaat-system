import axios from 'axios';
import type { AxiosInstance } from 'axios';

function resolvePublicBaseUrl(rawUrl?: string): string {
  const base = (rawUrl || 'http://localhost:5000/api').replace(/\/+$/, '');
  if (base.endsWith('/public')) return base;
  if (base.endsWith('/admin')) return `${base.slice(0, -6)}/public`;
  if (base.endsWith('/usta')) return `${base.slice(0, -5)}/public`;
  return `${base}/public`;
}

const clientApi: AxiosInstance = axios.create({
  baseURL: resolvePublicBaseUrl(import.meta.env.VITE_API_URL),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Passwordless Magic-Link Portal — unwrap response.data directly
clientApi.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error.response ? error.response.data : error)
);

export default clientApi;
