/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // CivicLens Single Source of Truth
        primary: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
          tint: '#EFF6FF',
          'border-tint': '#BFDBFE',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        navy: {
          DEFAULT: '#0F2A5C', // ONLY for footer & CTA banner
          dark: '#0A1E42',
        },
        surface: {
          DEFAULT: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        ink: {
          DEFAULT: '#0F172A',
          muted: '#64748B',
          subtle: '#94A3B8',
        },
        status: {
          submitted: { text: '#64748B', bg: '#F1F5F9' },
          verified: { text: '#2563EB', bg: '#DBEAFE' },
          inProgress: { text: '#D97706', bg: '#FEF3C7' },
          resolved: { text: '#16A34A', bg: '#DCFCE7' },
        },
        severity: {
          low: { text: '#64748B', bg: '#F1F5F9' },
          medium: { text: '#D97706', bg: '#FEF3C7' },
          high: { text: '#EA580C', bg: '#FFEDD5' },
          critical: { text: '#DC2626', bg: '#FEE2E2' },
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
        'input': '12px',
        'button': '12px',
        'card': '16px',
        'xl': '12px',
        '2xl': '16px',
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        'card': '0 4px 16px 0 rgba(15, 23, 42, 0.06)',
        'elevated': '0 10px 25px -4px rgba(15, 23, 42, 0.08), 0 4px 10px -2px rgba(15, 23, 42, 0.04)',
      }
    },
  },
  plugins: [],
}
