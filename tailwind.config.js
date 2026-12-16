/** @type {import('tailwindcss').Config} */
// CHAE-KEY 톤: 남아 있는 Flowbite 'blue'는 브랜드색(#A77B4A)으로, gray는 zinc로 맞춘다.
export default {
  content: ['./src/**/*.{html,js,svelte,ts}', './node_modules/flowbite-svelte/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Pretendard Variable"', 'Pretendard', '-apple-system', '"Segoe UI"', '"Malgun Gothic"', 'sans-serif'] },
      colors: {
        blue: { 50: '#f6efe7', 100: '#ede0d0', 200: '#dcc3a6', 300: '#c9a57d', 400: '#b88f62', 500: '#a77b4a', 600: '#a77b4a', 700: '#8f683d', 800: '#735331', 900: '#5a4127', 950: '#33251a' },
        gray: { 50: '#f8f8f9', 100: '#f3f3f5', 200: '#e4e4e7', 300: '#d4d4d8', 400: '#a1a1aa', 500: '#74747c', 600: '#52525b', 700: '#3f3f46', 800: '#27272a', 900: '#18181b', 950: '#09090b' }
      },
      borderRadius: { lg: '8px', xl: '8px', '2xl': '8px' }
    }
  },
  plugins: [require('flowbite/plugin')],
  darkMode: 'class'
};
