/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#07080b',
          900: '#0b0c0f',
          800: '#111318',
          700: '#171a20',
          600: '#1f232b',
        },
        amber: {
          glow: '#e0a24e',
          deep: '#c98a3c',
          soft: '#f5c98a',
        },
        accent: {
          green: '#7ea87e',
          red: '#e05a3a',
          brown: '#b78a4a',
        },
        cream: '#efe9df',
        muted: '#8a8a8a',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(224, 162, 78, 0.35)',
      },
    },
  },
  plugins: [],
};
