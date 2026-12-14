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
        brand: {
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
          tan: '#7c6a4f',
          gold: '#c29b38',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        // Legacy alias: headings across the site use `font-serif`.
        serif: ['var(--font-display)', 'var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      // Tailwind v4 names used throughout the codebase (v3.4 lacks them, so
      // ~440 class usages previously compiled to nothing).
      boxShadow: {
        '2xs': '0 1px rgb(0 0 0 / 0.05)',
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        card: '0 1px 2px rgb(26 26 24 / 0.04), 0 6px 20px -12px rgb(26 26 24 / 0.12)',
        lift: '0 2px 4px rgb(26 26 24 / 0.04), 0 18px 36px -18px rgb(26 26 24 / 0.22)',
      },
      backdropBlur: {
        xs: '4px',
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
