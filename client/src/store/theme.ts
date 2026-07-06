import { create } from 'zustand';

interface ThemeState {
  dark: boolean;
  toggle: () => void;
}

export const useTheme = create<ThemeState>((set) => ({
  dark: document.documentElement.classList.contains('dark'),
  toggle: () =>
    set((s) => {
      const dark = !s.dark;
      document.documentElement.classList.toggle('dark', dark);
      localStorage.setItem('fc-theme', dark ? 'dark' : 'light');
      return { dark };
    }),
}));
