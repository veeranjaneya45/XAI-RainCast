/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'space-black': '#030712',
        'glass-panel': 'rgba(15, 23, 42, 0.75)',
        'glass-border': 'rgba(255, 255, 255, 0.08)',
        'aurora-cyan': '#06b6d4',
        'aurora-purple': '#8b5cf6',
        'radar-green': '#10b981',
      },
      backdropBlur: {
        'glass': '24px',
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(6, 182, 212, 0.35)',
        'neon-red': '0 0 20px rgba(239, 68, 68, 0.45)',
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};