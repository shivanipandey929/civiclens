/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Uber-style Single Source of Truth
        ink: {
          DEFAULT: '#000000',
          hover: '#1F1F1F',
          muted: '#545454',
        },
        accent: {
          DEFAULT: '#276EF1',
          hover: '#1E5AC8',
          subtle: '#E8F0FE',
        },
        primary: {
          DEFAULT: '#000000',
          hover: '#1F1F1F',
          tint: '#F3F3F3',
          'border-tint': '#E2E2E2',
        },
        bg: {
          DEFAULT: '#F6F6F6',
          page: '#F6F6F6',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          card: '#FFFFFF',
          subtle: '#F3F3F3',
          border: '#E2E2E2',
        },
        status: {
          submitted: { text: '#545454', bg: '#EEEEEE' },
          verified: { text: '#276EF1', bg: '#E8F0FE' },
          inProgress: { text: '#B76E00', bg: '#FFF3D6' },
          resolved: { text: '#05944F', bg: '#DFF5E8' },
          critical: { text: '#E11900', bg: '#FDECEA' },
        },
        severity: {
          low: { text: '#545454', bg: '#EEEEEE' },
          medium: { text: '#B76E00', bg: '#FFF3D6' },
          high: { text: '#E11900', bg: '#FDECEA' },
          critical: { text: '#E11900', bg: '#FDECEA' },
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'xs': ['12px', { lineHeight: '16px' }],
        'sm': ['14px', { lineHeight: '20px' }],
        'base': ['16px', { lineHeight: '24px' }],
        'xl': ['20px', { lineHeight: '28px' }],
        '2xl': ['28px', { lineHeight: '36px' }],
        '4xl': ['40px', { lineHeight: '48px' }],
      },
      borderRadius: {
        'button': '8px',
        'input': '8px',
        'card': '12px',
        'modal': '16px',
        'xl': '8px',
        '2xl': '12px',
        '3xl': '16px',
      },
      letterSpacing: {
        heading: '-0.02em',
      }
    },
  },
  plugins: [],
}
