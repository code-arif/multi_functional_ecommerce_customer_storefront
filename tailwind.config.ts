import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '15px',
        sm: '15px',
        md: '15px',
        lg: '15px',
        xl: '15px',
      },
      screens: {
        sm: '576px',
        md: '768px',
        lg: '992px',
        xl: '1200px',
      },
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: 'rgb(var(--color-primary-rgb, 216 55 62) / <alpha-value>)',
          hover: 'rgb(var(--color-primary-hover-rgb, 192 45 52) / <alpha-value>)',
          light: 'rgb(var(--color-primary-light-rgb, 253 232 233) / <alpha-value>)',
          dark: 'rgb(var(--color-primary-dark-rgb, 179 34 41) / <alpha-value>)',
        },
        accent: {
          DEFAULT: '#fedc19', // Z-SHOP Golden Yellow badge & highlight
          hover: '#e5c613',
          dark: '#cca604',
        },
        dark: {
          DEFAULT: '#222222', // Headings, bold dark elements
          muted: '#404040',   // Base body text color
          light: '#666666',   // Meta text, breadcrumbs, muted labels
        },
        surface: {
          DEFAULT: '#ffffff',
          gray: '#f4f4f4',    // Z-SHOP bg-gray section backgrounds
          light: '#f8f8f8',   // Subtle card backgrounds
          border: '#e5e5e5',  // Border color
        },
      },
      fontFamily: {
        sans: ['var(--font-open-sans)', 'Open Sans', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 8px rgba(0, 0, 0, 0.08)',
        dropdown: '0 6px 12px rgba(0, 0, 0, 0.12)',
        modal: '0 10px 30px rgba(0, 0, 0, 0.25)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        dropdownFadeIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out forwards',
        dropdownFadeIn: 'dropdownFadeIn 0.2s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
