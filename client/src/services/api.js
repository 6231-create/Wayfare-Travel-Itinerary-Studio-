import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      if (localStorage.getItem('wf_token') && !err.config?.url?.includes('/auth/login')) {
        localStorage.removeItem('wf_token');
        localStorage.removeItem('wf_user');
        window.dispatchEvent(new Event('wf:unauthorized'));
      }
    }
    return Promise.reject(err);
  }
);

export default api;
