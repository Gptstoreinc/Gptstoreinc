/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--fc-canvas) / <alpha-value>)',
        surface: 'rgb(var(--fc-surface) / <alpha-value>)',
        raised: 'rgb(var(--fc-raised) / <alpha-value>)',
        edge: 'rgb(var(--fc-edge) / <alpha-value>)',
        ink: 'rgb(var(--fc-ink) / <alpha-value>)',
        muted: 'rgb(var(--fc-muted) / <alpha-value>)',
        accent: 'rgb(var(--fc-accent) / <alpha-value>)',
        'accent-soft': 'rgb(var(--fc-accent-soft) / <alpha-value>)',
        success: 'rgb(var(--fc-success) / <alpha-value>)',
        danger: 'rgb(var(--fc-danger) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #F3D27A 0%, #D4A537 50%, #9C6B1F 100%)',
      },
      boxShadow: {
        card: '0 1px 2px rgb(0 0 0 / 0.08), 0 8px 24px -12px rgb(0 0 0 / 0.25)',
        glow: '0 0 0 1px rgb(212 165 55 / 0.35), 0 4px 24px -6px rgb(212 165 55 / 0.45)',
      },
    },
  },
  plugins: [],
};
