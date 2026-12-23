/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F04416',
          brightOrange: '#FF7900',
          yellow: '#FFCC00',
          red: '#D71920',
          blue: '#0755A0',
          navy: '#082C59',
          lime: '#72C832',
          cream: '#FFF9EF',
          ink: '#17243A',
          muted: '#64748B',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -4px rgba(8, 44, 89, 0.08), 0 2px 8px -2px rgba(240, 68, 22, 0.05)',
        elevated: '0 16px 36px -6px rgba(8, 44, 89, 0.14)',
      },
    },
  },
  plugins: [],
};
