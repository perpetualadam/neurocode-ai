/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'neuro-dark': '#0f172a',
        'neuro-blue': '#3b82f6',
        'neuro-purple': '#8b5cf6',
      },
    },
  },
  plugins: [],
};

