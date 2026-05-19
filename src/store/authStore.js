import { create } from 'zustand';

const useAuthStore = create((set) => ({
  token: sessionStorage.getItem('vehora_token') || null,
  user: JSON.parse(sessionStorage.getItem('vehora_user') || 'null'),

  login: (token, user) => {
    sessionStorage.setItem('vehora_token', token);
    sessionStorage.setItem('vehora_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    sessionStorage.removeItem('vehora_token');
    sessionStorage.removeItem('vehora_user');
    set({ token: null, user: null });
  },
}));

export default useAuthStore;
