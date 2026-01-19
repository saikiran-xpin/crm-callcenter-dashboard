/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'icp-primary': '#0f4c5c',
        'icp-primary-dark': '#0a3540',
        'icp-primary-light': '#1a6b7d',
        'icp-gray': {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        'icp-success': '#059669',
        'icp-success-light': '#d1fae5',
        'icp-warning': '#d97706',
        'icp-warning-light': '#fef3c7',
        'icp-error': '#dc2626',
        'icp-error-light': '#fee2e2',
        'icp-info': '#0284c7',
        'icp-info-light': '#e0f2fe',
        'icp-bg': '#f8fafc',
        'icp-surface': '#ffffff',
      },
    },
  },
  plugins: [],
}
