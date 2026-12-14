import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design tokens (Claude blueprint A, 2026-12-14)
        paper: '#FBFAF6',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#14231C',
          2: '#43564C',
          3: '#61756A',
        },
        line: '#DFE6DC',
        focus: '#1D6FEB',
        // Text on the dark brand-ink band/footer
        'on-dark': '#EAF3EC',
        'on-dark-2': '#B9CFC0',
        danger: '#B42318',
        // Cartographic data palette — for map fills/thumbnails, not chrome actions
        map: {
          green: '#0B5C3F',
          amber: '#E8A33D',
          blue: '#2E6FB7',
          clay: '#C65D3B',
          purple: '#7A5CA8',
          teal: '#3E9B8F',
          rose: '#B84A6E',
          olive: '#8A7A3A',
          land: '#F3EFE3',
          water: '#DCE9EE',
          'state-stroke': '#9AA79B',
          'county-stroke': '#C9CFC4',
        },
        brand: {
          DEFAULT: '#0B5C3F',
          hover: '#084A33',
          ink: '#06301F',
          tint: '#E7F1E9',
          // Legacy numeric scale (existing components); migrate opportunistically
          50: '#f4f8f5',
          100: '#e5efe9',
          200: '#c7ded2',
          300: '#9ec4b2',
          400: '#5c9a7c',
          500: '#2a6e4e',
          600: '#235c41',
          700: '#1d4a35',
          800: '#173b2a',
          900: '#122e21',
          950: '#081710',
        },
        navy: {
          50: '#fcfbf9',
          100: '#f7f6f2',
          200: '#e8e6e1',
          300: '#d5d2ca',
          400: '#a3a097',
          500: '#737067',
          600: '#54524b',
          700: '#383632',
          800: '#262522',
          900: '#1a1a18',
          950: '#111110',
        },
        accent: {
          DEFAULT: '#D97706',
          tan: '#7c6a4f',
          gold: '#c29b38',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      fontSize: {
        display: ['clamp(2.125rem, 4.2vw, 3.25rem)', { lineHeight: '1.05', fontWeight: '750' }],
        h2: ['clamp(1.625rem, 3vw, 2.125rem)', { lineHeight: '1.15', fontWeight: '700' }],
        h3: ['1.25rem', { lineHeight: '1.3', fontWeight: '650' }],
        card: ['1rem', { lineHeight: '1.4', fontWeight: '650' }],
        body: ['1rem', { lineHeight: '1.6' }],
        small: ['0.875rem', { lineHeight: '1.55' }],
        caption: ['0.8125rem', { lineHeight: '1.5' }],
        eyebrow: ['0.75rem', { lineHeight: '1.4', fontWeight: '700', letterSpacing: '0.12em' }],
      },
      borderRadius: {
        chip: '999px',
        input: '10px',
        card: '14px',
        panel: '18px',
        modal: '20px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 35, 28, 0.05), 0 4px 14px rgba(20, 35, 28, 0.05)',
        'card-hover': '0 2px 4px rgba(20, 35, 28, 0.06), 0 12px 28px rgba(20, 35, 28, 0.12)',
        'map-frame': '0 2px 6px rgba(6, 48, 31, 0.10), 0 18px 44px rgba(6, 48, 31, 0.16)',
      },
      maxWidth: {
        container: '1200px',
      },
      spacing: {
        '4.5': '1.125rem',
        '5.5': '1.375rem',
      },
    },
  },
  plugins: [
    typography,
  ],
};

export default config;
