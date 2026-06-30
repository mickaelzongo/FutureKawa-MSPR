/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F7F3ED',          // creme - fond general
        surface: '#FFFFFF',     // cartes / surfaces
        beige: '#F0E0D2',       // beige cuivre clair - sections secondaires
        coffee: '#B5651D',      // cuivre - accent principal
        'coffee-dark': '#8F4F16',
        brown: '#2B1D14',       // brun fonce - sidebar/elements forts
        'brown-light': '#6B5D52',
        ink: '#2B1D14',
        'ink-muted': '#6B5D52',
        border: '#E4DDD3',
        conforme: '#4F7942',
        'conforme-light': '#E6EDE3',
        alerte: '#D98E04',
        'alerte-light': '#FBF0DA',
        perime: '#B23A2E',
        'perime-light': '#F6E2DF',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(43, 29, 20, 0.08)',
      },
    },
  },
  plugins: [],
};
