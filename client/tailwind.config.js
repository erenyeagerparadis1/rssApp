/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#111118',
          dark: '#0a0a0f',
          light: '#1a1a24',
          hover: '#22222e',
        },
        accent: {
          intl: '#3b82f6',
          national: '#f97316',
          regional: '#10b981',
          money: '#eab308',
          cyber: '#ef4444',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
