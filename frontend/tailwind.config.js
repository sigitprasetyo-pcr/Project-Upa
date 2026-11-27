/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#0f131d',
        'surface-dim': '#0f131d',
        'surface-bright': '#353944',
        'surface-container-lowest': '#0a0e18',
        'surface-container-low': '#171b26',
        'surface-container': '#1c1f2a',
        'surface-container-high': '#262a35',
        'surface-container-highest': '#313540',
        'surface-variant': '#313540',
        'on-surface': '#dfe2f1',
        'on-surface-variant': '#d3c5ac',
        'inverse-surface': '#dfe2f1',
        'inverse-on-surface': '#2c303b',
        outline: '#9c8f79',
        'outline-variant': '#4f4633',
        'surface-tint': '#f9bd22',
        primary: '#ffe1a7',
        'on-primary': '#402d00',
        'primary-container': '#fbbf24',
        'on-primary-container': '#6c4f00',
        'inverse-primary': '#795900',
        secondary: '#44e2cd',
        'on-secondary': '#003731',
        'secondary-container': '#03c6b2',
        'on-secondary-container': '#004d44',
        tertiary: '#e2e2ff',
        'on-tertiary': '#131e8c',
        'tertiary-container': '#c0c4ff',
        'on-tertiary-container': '#3d48b0',
        'tertiary-fixed': '#e0e0ff',
        'tertiary-fixed-dim': '#bdc2ff',
        error: '#ffb4ab',
        'on-error': '#690005',
        'error-container': '#93000a',
        'on-error-container': '#ffdad6',
        background: '#0f131d',
        'on-background': '#dfe2f1'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
