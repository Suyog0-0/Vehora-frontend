import { create } from 'zustand';

const useAuthStore = create((set) => ({
  token: localStorage.getItem('vehora_token') || null,
  user: JSON.parse(localStorage.getItem('vehora_user') || 'null'),

  login: (token, user) => {
    localStorage.setItem('vehora_token', token);
    localStorage.setItem('vehora_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('vehora_token');
    localStorage.removeItem('vehora_user');
    set({ token: null, user: null });
  },
}));

export default useAuthStore;