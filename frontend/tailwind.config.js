/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#0d121d',
        'surface-dim': '#0a0f18',
        'surface-bright': '#2d3954',
        'surface-container-lowest': '#080c14',
        'surface-container-low': '#121826',
        'surface-container': '#182032',
        'surface-container-high': '#1f293f',
        'surface-container-highest': '#28344f',
        'surface-variant': '#2b364e',
        'on-surface': '#eef2fa',
        'on-surface-variant': '#a9b5cc',
        'inverse-surface': '#eef2fa',
        'inverse-on-surface': '#1e2536',
        outline: '#7d8ba3',
        'outline-variant': '#303b52',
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
        background: '#0d121d',
        'on-background': '#eef2fa'
      },
      fontFamily: {
        display: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Inter"', 'sans-serif'],
        sans: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Inter"', 'sans-serif']
      }
    }
  },
  plugins: []
};
