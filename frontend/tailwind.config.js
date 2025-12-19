/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0066cc',
        'primary-hover': '#0052a3',
        secondary: '#00cc66',
        danger: '#cc0000',
        'danger-hover': '#a30000',
        'bg-primary': '#1a1a1a',
        'bg-secondary': '#2a2a2a',
        'bg-tertiary': '#3a3a3a',
      }
    },
  },
  plugins: [],
}
