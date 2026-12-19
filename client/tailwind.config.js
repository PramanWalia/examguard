/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#f8f8f5', 100: '#eff0eb', 200: '#dfe2da', 300: '#c7cdc3',
          400: '#919c94', 500: '#657068', 600: '#525e57', 700: '#3a463f',
          800: '#2b3530', 900: '#1b2420', 950: '#111915',
        },
        brand: {
          50: '#eef6f1', 100: '#d9eee2', 200: '#b1dbc5', 300: '#89c9a7',
          400: '#62b58a', 500: '#31865e', 600: '#146546', 700: '#0e533b',
          800: '#104632', 900: '#103b2e', 950: '#082b22',
        },
      },
      fontFamily: {
        sans: ['DM Sans Variable', 'system-ui', 'sans-serif'],
        display: ['Newsreader Variable', 'Georgia', 'serif'],
      },
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      boxShadow: {
        soft: '0 1px 2px rgb(27 36 32 / 0.04)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'fade-in': 'fade-in 300ms cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
