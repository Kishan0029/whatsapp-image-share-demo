/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#580C99',
          dark: '#450978',
          light: '#f5eeff',
          border: '#e3d2f8'
        }
      }
    },
  },
  plugins: [],
}
