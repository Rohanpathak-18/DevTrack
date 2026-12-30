import { create } from 'zustand';
export const useThemeStore = create((set) => ({
  theme: localStorage.getItem('devtrack-theme') || 'light',
  toggle() {
    set((s) => {
      const theme = s.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('devtrack-theme', theme);
      document.documentElement.dataset.theme = theme;
      return { theme };
    });
  },
  init() {
    document.documentElement.dataset.theme = localStorage.getItem('devtrack-theme') || 'light';
  },
}));
