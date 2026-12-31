/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
        headings: ['Outfit', 'sans-serif'],
      },
      colors: {
        forest: '#064e3b',
        ink: '#13251e',
        muted: '#52645a',
        mint: '#e7f6ed',
        field: '#f6f9f5',
        line: '#e1e9e2',
        brand: {
          light: '#e7f6ed',
          DEFAULT: '#087c53',
          dark: '#064e3b',
          accent: '#f59e0b',
        }
      },
      keyframes: {
        'farm-fade': {
          from: { opacity: '0', transform: 'translateY(7px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'farm-slide': {
          from: { opacity: '0.45', transform: 'translateX(14px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        'farm-fade': 'farm-fade 0.55s ease-out both',
        'farm-slide': 'farm-slide 0.32s ease-out both',
      },
    },
  },
  plugins: [],
}
