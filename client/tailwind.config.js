/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      colors: {
        ink: { 950: '#0b1020', 900: '#111833', 800: '#1a2347', 700: '#2a3563' },
        brand: { 400: '#2dd4bf', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e' },
        iris: { 500: '#6366f1', 600: '#4f46e5' },
      },
      keyframes: { rise: { '0%': { opacity: 0, transform: 'translateY(8px)' }, '100%': { opacity: 1, transform: 'none' } } },
      animation: { rise: 'rise .35s ease-out' },
    },
  },
  plugins: [],
};
