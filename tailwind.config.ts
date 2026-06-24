import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  safelist: [
    'text-green-400',
    'border-green-400/40',
    'bg-green-400/10',
    'text-red-400',
    'border-red-400/40',
    'bg-red-400/10',
    'text-blue-400',
    'border-blue-400/40',
    'bg-blue-400/10',
  ],
  theme: {
    extend: {
      colors: {
        'baba-black': '#09080A',
        'baba-charcoal': '#1A1518',
        'baba-gold': '#C4973A',
        'baba-gold-light': '#E8C87A',
        'baba-cream': '#F0E3C8',
        'baba-burgundy': '#3D1020',
        'baba-ember': '#FF6B2B',
        'baba-ember-soft': '#FF8C42',
        'baba-ember-glow': 'rgba(255, 107, 43, 0.12)',
        'baba-ember-glow-strong': 'rgba(255, 140, 66, 0.08)',
      },
      fontFamily: {
        cormorant: ['var(--font-cormorant)', 'serif'],
        nastaliq: ['var(--font-nastaliq)', 'serif'],
        inter: ['var(--font-inter)', 'sans-serif'],
        trajan: ['var(--font-trajan)', 'serif'],
      },
      letterSpacing: {
        widest: '0.2em',
      },
    },
  },
  plugins: [],
};

export default config;
