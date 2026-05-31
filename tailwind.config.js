/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{html,ts,tsx,js,jsx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cs: {
          'bg-primary': '#1a1b2e',
          'bg-secondary': '#242538',
          'bg-tertiary': '#2d2e44',
          'accent': '#7c3aed',
          'accent-light': '#a78bfa',
          'text-primary': '#e2e8f0',
          'text-secondary': '#94a3b8',
          'success': '#10b981',
          'error': '#ef4444',
          'warning': '#f59e0b',
          'border': '#374151',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
