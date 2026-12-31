/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B2A44',
          light: '#133D61',
          dark: '#071D30',
        },
        teal: {
          DEFAULT: '#14A38B',
          hover: '#108974',
          soft: '#E6F6F3',
        },
        surface: {
          DEFAULT: '#F5F8FA',
          card: '#FFFFFF',
          border: '#E2E9F0',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -4px rgba(11, 42, 68, 0.08)',
        card: '0 10px 30px -10px rgba(11, 42, 68, 0.1)',
        elevated: '0 20px 45px -15px rgba(11, 42, 68, 0.16)',
      },
    },
  },
  plugins: [],
};
