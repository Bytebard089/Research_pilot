/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        brand: {
          purple: '#8b5cf6',
          blue: '#3b82f6',
          green: '#10b981',
        }
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #8b5cf6, #6366f1, #3b82f6)',
        'gradient-text': 'linear-gradient(135deg, #a78bfa 0%, #60a5fa 50%, #34d399 100%)',
      },
      animation: {
        'gradient-shift': 'gradient-shift 3s ease infinite',
        'float-up': 'float-up 0.6s ease-out both',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'spin-slow': 'spin-slow 3s linear infinite',
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [typography],
}
