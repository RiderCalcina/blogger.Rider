/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/template.xml"
  ],
  theme: {
    extend: {
      colors: {
        paper: '#F9F8F4',
        obsidian: '#1A1A1A',
        sage: '#8A9A8A',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Manrope"', 'sans-serif'],
      }
    },
  },
  darkMode: 'class',
  plugins: [],
}
