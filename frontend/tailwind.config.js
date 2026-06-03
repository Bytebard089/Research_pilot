/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        amber: {
          DEFAULT: '#f59e0b',
          bright: '#fbbf24',
          dim: '#d97706',
        },
        teal: {
          DEFAULT: '#2dd4bf',
          dim: '#14b8a6',
        },
        ink: {
          DEFAULT: '#080b10',
          1: '#0c1018',
          2: '#111620',
          3: '#161c28',
          4: '#1c2333',
        },
      },
    },
  },
  plugins: [typography],
}
