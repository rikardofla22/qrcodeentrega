/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand colors - Blue petroleum
        brand: {
          50: '#E0F2F7',
          100: '#B3E0ED',
          200: '#80CBE2',
          300: '#4DB6D7',
          400: '#27A6CF',
          500: '#277DA1', // Primary
          600: '#1D6B8C',
          700: '#145770',
          800: '#0C4354',
          900: '#062F3B',
        },
        // Status colors
        delivered: {
          DEFAULT: '#16A34A',
          dark: '#2D6A4F',
        },
        leftAtCounter: {
          DEFAULT: '#F77F00',
          dark: '#D97706',
        },
        notDelivered: {
          DEFAULT: '#DC2626',
        },
      },
    },
  },
  plugins: [],
}
