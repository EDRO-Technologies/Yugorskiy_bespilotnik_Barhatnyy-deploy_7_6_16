/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'smart-dark': '#0F172A',
        'smart-blue': '#1E293B',
        'smart-accent': '#38BDF8',
        'smart-green': '#10B981',
        'smart-red': '#EF4444',
        'smart-gray': '#94A3B8',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
