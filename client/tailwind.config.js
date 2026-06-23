/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#E8F3EC',
          100: '#CDE6D6',
          400: '#2E9D63',
          500: '#0B6B3A',
          600: '#0A5E33',
          700: '#084D2A',
        },
        gold: { DEFAULT: '#E0A500', soft: '#F2C14E' },
        surface: 'var(--surface)',
        sunken: 'var(--sunken)',
        card: 'var(--card)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        priority: {
          low: '#64748B',
          medium: '#2563EB',
          high: '#D97706',
          urgent: '#DC2626',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 26, 23, 0.04), 0 4px 16px -4px rgba(15, 26, 23, 0.08)',
        lift: '0 8px 30px -8px rgba(15, 26, 23, 0.18)',
      },
      borderRadius: { xl: '1rem', '2xl': '1.25rem' },
      keyframes: {
        'slide-in': {
          '0%': { opacity: '0', transform: 'translateY(-8px) scale(0.99)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'pop': {
          '0%': { transform: 'scale(0.8)' },
          '50%': { transform: 'scale(1.15)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'slide-in': 'slide-in 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
        'pop': 'pop 0.3s ease-out',
      },
    },
  },
  plugins: [],
};
