/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#071A13',
        emerald: {
          deep: '#102C20',
          mid: '#183C2B',
        },
        botanical: '#24563B',
        gold: {
          DEFAULT: '#C6A15B',
          bright: '#D7B773',
          muted: '#9D7E42',
        },
        champagne: '#E8D6A9',
        ivory: '#F6F0E3',
        violet: {
          accent: '#9878C7',
          soft: '#B9A0DE',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      backgroundImage: {
        'radial-forest':
          'radial-gradient(ellipse at 50% 40%, rgba(36,86,59,0.28) 0%, rgba(16,44,32,0.16) 45%, rgba(7,26,19,0) 75%)',
        'gold-shimmer':
          'linear-gradient(120deg, #C6A15B 0%, #E8D6A9 45%, #C6A15B 100%)',
      },
      boxShadow: {
        'gold-glow': '0 0 30px rgba(198, 161, 91, 0.22)',
        'violet-glow': '0 0 60px rgba(152, 120, 199, 0.24)',
        'emerald-card': '0 20px 50px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};
