/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Noto Sans Bengali"', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Bengali"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        bengali: ['"Noto Sans Bengali"', 'sans-serif'],
      },
      colors: {
        bdgreen: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#006a4e',
          600: '#005840',
          700: '#004734',
          800: '#064e3b',
          900: '#022c22',
        },
        bdred: {
          50: '#fff1f2',
          100: '#ffe4e6',
          400: '#fb7185',
          500: '#f42a41',
          600: '#d91e33',
          700: '#be123c',
        },
        obsidian: {
          950: '#060a09',
          900: '#0b1210',
          850: '#101a17',
          800: '#16231f',
        },
      },
      backgroundImage: {
        'grid-subtle': 'linear-gradient(to right, rgba(16, 185, 129, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid-24': '24px 24px',
      },
    },
  },
  plugins: [],
};
