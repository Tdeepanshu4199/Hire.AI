/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#090B10',
        surface: '#11151F',
        elevated: '#161B28',
        border: {
          subtle: '#1F2637',
          strong: '#2E3852',
        },
        accent: {
          blue: '#3B82F6',
          blueHover: '#2563EB',
          violet: '#8B5CF6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 32px -12px rgba(59, 130, 246, 0.35)',
        violetGlow: '0 0 32px -12px rgba(139, 92, 246, 0.3)',
      },
    },
  },
  plugins: [],
};
