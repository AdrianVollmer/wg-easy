import type { Config } from 'tailwindcss';
import tailwindForms from '@tailwindcss/forms';

/** Theme tokens live as RGB channels in app.css so opacity modifiers work */
const token = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

export default {
  darkMode: 'selector',
  content: [],
  theme: {
    screens: {
      xxs: '450px',
      xs: '576px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        raised: token('raised'),
        line: token('line'),
        'line-hi': token('line-hi'),
        fg: token('fg'),
        muted: token('muted'),
        dim: token('dim'),
        accent: token('accent'),
        'on-accent': token('on-accent'),
        warn: token('warn'),
        violet: token('violet'),
        danger: token('danger'),
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Menlo', 'monospace'],
        display: ['"Chakra Petch"', '"IBM Plex Sans"', 'ui-sans-serif'],
      },
      boxShadow: {
        glow: '0 0 12px rgb(var(--c-accent) / 0.45)',
      },
    },
  },
  plugins: [tailwindForms],
} satisfies Config;
