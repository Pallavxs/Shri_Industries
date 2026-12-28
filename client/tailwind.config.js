/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#103765',
          blue: '#087FC1',
          cyan: '#16B9D1',
          ice: '#F4F8FC',
          ink: '#172B3A',
          muted: '#64748B',
          accent: '#43B76A',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -4px rgba(16, 55, 101, 0.08), 0 2px 8px -2px rgba(8, 127, 193, 0.05)',
        elevated: '0 18px 40px -8px rgba(16, 55, 101, 0.14)',
      },
    },
  },
  plugins: [],
};
