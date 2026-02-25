import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    fontFamily: {
      sans: ['var(--font-inter)'],
      figtree: ['var(--font-figtree)']
    },
    extend: {
      screens: {
        xxsm: '375px',
        xsm: '400px',
        xs: '450px'
      },
      fontSize: {
        xxs: '0.67rem'
      },
      boxShadow: {
        'radio-checked': '0px 0px 0px 4px rgba(156, 223, 173, 0.24)'
      },
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        popover: 'hsl(var(--popover))',
        'popover-foreground': 'hsl(var(--popover-foreground))',
        primary: 'hsl(var(--primary))',
        'primary-foreground': 'hsl(var(--primary-foreground))',
        secondary: 'hsl(var(--secondary))',
        'secondary-foreground': 'hsl(var(--secondary-foreground))',
        muted: 'hsl(var(--muted))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        accent: 'hsl(var(--accent))',
        'accent-foreground': 'hsl(var(--accent-foreground))',
        destructive: 'hsl(var(--destructive))',
        'destructive-foreground': 'hsl(var(--destructive-foreground))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        grey: {
          '100': 'var(--grey-100)',
          '400': 'var(--grey-400)',
          '500': 'var(--grey-500)',
          '600': 'var(--grey-600)',
          '700': 'var(--grey-700)',
          '800': 'var(--grey-800)'
        },
        error: {
          surface: '#FFF2F4',
          outline: '#FFBDC9',
          primary: '#FF1D45'
        },
        warning: {
          '200': '#F8DF9D',
          '300': '#F4CA63',
          '600': '#FDA23A'
        },
        success: {
          DEFAULT: '#036E43'
        },
        blue: {
          '400': '#7E9BE5'
        },
        brand: {
          bg: 'var(--brand-bg)',
          outline: 'var(--brand-outline)',
          primary: 'var(--brand-primary)',
          dark: 'var(--brand-dark)',
          hover: 'var(--brand-hover)',
          disabled: 'var(--brand-disabled)'
        },
        neutral: 'var(--neutral)',
        surface: {
          primary: 'hsl(var(--surface-primary))',
          secondary: 'hsl(var(--surface-secondary))',
          alternate: 'hsl(var(--surface-alternate))',
          navigation: 'hsl(var(--surface-navigation))'
        },
        divider: {
          primary: 'hsl(var(--divider-primary))',
          secondary: 'hsl(var(--divider-secondary))',
          tertiary: 'hsl(var(--divider-tertiary))'
        }
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in-up': 'fade-in-up 0.5s ease-in-out'
      }
    }
  },

  plugins: [require('tailwindcss-animate')]
} satisfies Config;
