import type { Config } from 'tailwindcss'

export default {
  content: ['./src/renderer/**/*.{html,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sky: { 50: 'var(--sky-50)', 300: 'var(--sky-300)', 600: 'var(--sky-600)' },
        pink: { 100: 'var(--pink-100)', 300: 'var(--pink-300)' },
        burgundy: { 700: 'var(--burgundy-700)', 800: 'var(--burgundy-800)' },
        background: 'var(--bg)',
        surface: 'var(--surface)',
        text: 'var(--text)',
        success: 'var(--success)',
        warning: 'var(--warning)',
        danger: 'var(--danger)'
      },
      borderRadius: {
        card: 'var(--radius-card)',
        input: 'var(--radius-input)',
        pill: 'var(--radius-pill)'
      },
      boxShadow: { card: 'var(--shadow-card)' },
      spacing: {
        1: 'var(--space-1)', 2: 'var(--space-2)', 3: 'var(--space-3)',
        4: 'var(--space-4)', 5: 'var(--space-5)', 6: 'var(--space-6)',
        8: 'var(--space-8)', 10: 'var(--space-10)', 12: 'var(--space-12)'
      }
    }
  },
  plugins: []
} satisfies Config
