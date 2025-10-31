import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        bg: '#0f172a',
        surface: '#111827',
        muted: '#1f2937',
        fg: '#f9fafb',
        'fg-muted': '#cbd5f5',
        brand: {
          DEFAULT: '#3b82f6',
          foreground: '#0b101f',
        },
        success: {
          DEFAULT: '#10b981',
          foreground: '#022c22',
        },
        warning: {
          DEFAULT: '#f59e0b',
          foreground: '#1c0a00',
        },
        error: {
          DEFAULT: '#ef4444',
          foreground: '#270707',
        },
      },
      spacing: {
        xs: '0.25rem', // 4px
        sm: '0.5rem', // 8px
        md: '0.75rem', // 12px
        lg: '1rem', // 16px
        xl: '1.5rem', // 24px
        '2xl': '2rem', // 32px
      },
      borderRadius: {
        md: '0.375rem', // 6px
        xl: '0.75rem', // 12px
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
      },
    },
  },
  plugins: [],
}

export default config

