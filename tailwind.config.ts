/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-ui)'],
      },
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-subtle': 'var(--surface-subtle)',
        ink: 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        'hero-bg': 'var(--hero-bg)',
        'hero-ink': 'var(--hero-ink)',
        'hero-muted': 'var(--hero-muted)',
        gold: 'var(--gold)',
        'gold-soft': 'var(--gold-soft)',
        'gold-ink': 'var(--gold-ink)',
        'gold-graphic': 'var(--gold-graphic)',
        crimson: 'var(--crimson)',
        'crimson-btn': 'var(--crimson-btn)',
        'crimson-soft': 'var(--crimson-soft)',
        'crimson-ink': 'var(--crimson-ink)',
        positive: 'var(--positive)',
        'positive-soft': 'var(--positive-soft)',
      },
    },
  },
  plugins: [],
};

export default config;
