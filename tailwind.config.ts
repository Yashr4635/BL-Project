import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: {
          DEFAULT: '#142C29',
          light: '#1E3F3B',
          dark: '#0E201D',
        },
        lime: {
          brand: '#D4F5A5',
          hover: '#C4EC8B',
        },
        ivory: {
          DEFAULT: '#F6F5F0',
          dark: '#EAE8DF',
        },
        teal: {
          brand: '#79BDA7',
          soft: '#E6F4EF',
        },
        slate: {
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(20, 44, 41, 0.05)',
        card: '0 1px 3px 0 rgba(20, 44, 41, 0.06), 0 1px 2px -1px rgba(20, 44, 41, 0.04)',
      },
    },
  },
  plugins: [],
} satisfies Config
