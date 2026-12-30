import { create } from 'zustand';
import api from '../services/api';
export const useAuthStore = create((set) => ({
  user: null,
  loading: true,
  async checkAuth() {
    try {
      const r = await api.get('/auth/me');
      set({ user: r.data.user });
    } catch {
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },
  async login(identity, password) {
    const r = await api.post('/auth/login', { identity, password });
    set({ user: r.data.user });
    return r;
  },
  async signup(payload) {
    const r = await api.post('/auth/signup', payload);
    set({ user: r.data.user });
    return r;
  },
  async logout() {
    await api.post('/auth/logout');
    set({ user: null });
  },
  setUser(user) {
    set({ user });
  },
}));
