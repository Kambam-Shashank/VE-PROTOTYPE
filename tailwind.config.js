/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-yellow': '#F4D03F',
        'brand-orange': '#FF6B35',
      },
      fontFamily: {
        'display': ['Bebas Neue', 'Oswald', 'Impact', 'sans-serif'],
        'heading': ['Oswald', 'sans-serif'],
        'tech': ['Rajdhani', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
