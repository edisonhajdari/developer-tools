/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.06), 0 6px 18px rgba(16,24,40,0.06)'
      }
    }
  },
  plugins: []
};
