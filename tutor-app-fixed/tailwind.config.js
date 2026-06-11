/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        ink: '#1A1F2E',
        slate: '#4A5568',
        mist: '#F7F8FC',
        card: '#FFFFFF',
        accent: '#5B6AF0',
        'accent-light': '#EEF0FE',
        'accent-dark': '#3D4ED4',
        success: '#22C55E',
        'success-light': '#DCFCE7',
        warning: '#F59E0B',
        'warning-light': '#FEF3C7',
        danger: '#EF4444',
        'danger-light': '#FEE2E2',
      },
    },
  },
  plugins: [],
}
