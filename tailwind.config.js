import { createRequire } from 'module'
const require = createRequire(import.meta.url)

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "node_modules/flowbite-react/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        shippori: ['"Shippori Mincho"', 'serif'],
        sarabun:  ['Sarabun', 'sans-serif'],
      },
      colors: {
        // Gold accent — used for highlights, links, badges
        primary: {
          50:  '#FBF8F2',
          100: '#F4EDD9',
          200: '#E9D9B3',
          300: '#DEC28D',
          400: '#C9A96E',   // ← main gold
          500: '#B8904F',
          600: '#9A7640',
          700: '#7D5E33',
          800: '#664D2A',
          900: '#543F22',
          950: '#2C2011',
          DEFAULT: '#C9A96E',
        },
        // Sumi ink — used for backgrounds, text, buttons
        ink: {
          DEFAULT: '#1A1A1A',
          soft:    '#2C2C2C',
          muted:   '#6B6B6B',
        },
        // Washi paper — main background
        washi: '#F7F5F0',
        // Subtle border
        'shizen-border': '#E8E4DC',
      },
    },
  },
  plugins: [
    require('flowbite/plugin'),
  ],
}
