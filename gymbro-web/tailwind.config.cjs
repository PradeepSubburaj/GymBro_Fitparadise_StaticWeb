/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        surface: 'hsl(var(--surface))',
        panel: 'hsl(105.23deg 72.7% 21.43%)',
        border: 'hsl(var(--border))',
        brand: {
          50: '#e7faf6',
          100: '#cff6ed',
          200: '#ffffff',
          300: '#65debf',
          400: '#36c7a0',
          500: '#1ba885',
          600: '#15876d',
          700: '#146b59',
          800: '#155649',
          900: '#15483d',
        },
        accent: {
          500: '#f59e0b',
          600: '#d97706',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -16px rgba(5, 20, 18, 0.25)',
      },
      fontFamily: {
        sans: ['"Manrope"', '"Segoe UI"', 'sans-serif'],
        display: ['"Sora"', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
