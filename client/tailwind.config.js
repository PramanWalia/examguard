/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: {
          50: '#f6f7fb', 100: '#eef1f6', 200: '#dfe4ee', 300: '#c4ccda',
          400: '#96a2b6', 500: '#626f85', 600: '#4c5971', 700: '#364258',
          800: '#252e41', 900: '#161d2d', 950: '#0c1220',
        },
        brand: {
          50: '#eef4ff', 100: '#dfebff', 200: '#bfd6ff', 300: '#93baff',
          400: '#6998ff', 500: '#416ff7', 600: '#2656ed', 700: '#1d43c9',
          800: '#1b389d', 900: '#173186', 950: '#10235c',
        },
      },
      fontFamily: {
        sans: ['DM Sans Variable', 'system-ui', 'sans-serif'],
        display: ['DM Sans Variable', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: { DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)' },
      boxShadow: {
        soft: '0 2px 5px rgb(17 31 62 / 0.035)',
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
