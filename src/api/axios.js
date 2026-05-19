import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:7000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('vehora_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If 401 -> go to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('vehora_token');
      sessionStorage.removeItem('vehora_user');
      window.location.replace('/login');
    }
    return Promise.reject(err);
  }
);

export default api;
