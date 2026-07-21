/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0D1117',
        surface: '#21262D',
        primary: '#2F81F7',
        error: '#f85149',
        success: '#2ea043',
      }
    },
  },
  plugins: [],
}
