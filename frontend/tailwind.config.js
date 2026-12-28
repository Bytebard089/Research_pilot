/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // The report speaks in the sans; words copied from a source are always in the serif.
        sans: ['"Schibsted Grotesk"', 'system-ui', 'sans-serif'],
        source: ['Newsreader', 'Georgia', 'serif'],
      },
      colors: {
        marker: '#ffe45c',
        ink: { DEFAULT: '#16181d', soft: '#565b66' },
        desk: '#eceef1',
        line: '#d3d7dd',
        doubt: '#a34700',
        wrong: '#b8134f',
      },
    },
  },
}
