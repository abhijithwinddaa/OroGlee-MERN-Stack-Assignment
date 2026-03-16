/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#fffaf2',
        ink: '#18222d',
        mint: '#d8f2ec',
        coral: '#f67858',
        teal: '#11786d',
        sand: '#f2e4c8',
      },
      boxShadow: {
        float: '0 24px 60px rgba(24, 34, 45, 0.12)',
      },
      backgroundImage: {
        dots: 'radial-gradient(circle at 1px 1px, rgba(17, 120, 109, 0.15) 1px, transparent 0)',
      },
    },
  },
  plugins: [],
}
