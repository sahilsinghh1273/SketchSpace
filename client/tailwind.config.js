// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0f172a',       // Deep Slate
        secondary: '#1e293b',     // Slightly lighter slate for cards
        accent: '#fbbf24',        // Chalk Amber (creative/organic)
        'accent-dark': '#f59e0b', // Darker Amber for hover states
        highlight: '#f8f9fa',     // Soft Off-White
        subtle: '#94a3b8',        // Muted gray-blue for descriptions
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'], 
      },
      animation: {
        'ping-slow': 'ping 3s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {},
    },
  },
  plugins: [],
}