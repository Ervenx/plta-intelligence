/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blueVibrant: '#047ADB',
        orangeEnergy: '#FF9305',
        blackCharcoal: '#151515',
        bgCanvas: '#F8FAFC',
        surfacePanel: '#FFFFFF',
        borderSubtle: '#E2E8F0'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}