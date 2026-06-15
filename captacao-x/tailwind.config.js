/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#0B0E14',
          surface: '#141923',
          elevated: '#1B2230',
        },
        accent: {
          DEFAULT: '#C9A24B',
          dark: '#A6843A',
          light: '#E0C375',
        },
        teal: {
          DEFAULT: '#4FD1C5',
        },
        border: 'rgba(255,255,255,0.06)',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
