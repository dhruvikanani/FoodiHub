/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#FF5A5F',
        secondary: '#FF914D',
        accent: '#6C63FF',
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        background: '#F8FAFC',
        'dark-bg': '#0F172A',
        text: '#1E293B',
        'text-muted': '#64748B',
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #FF5A5F 0%, #FF914D 100%)',
        'gradient-accent': 'linear-gradient(135deg, #6C63FF 0%, #FF5A5F 100%)',
        'gradient-dark': 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
      },
      boxShadow: {
        glass: '0 8px 32px rgba(0, 0, 0, 0.08)',
        glow: '0 0 20px rgba(255, 90, 95, 0.3)',
        neumorph: '8px 8px 16px #d1d9e6, -8px -8px 16px #ffffff',
        'neumorph-dark': '8px 8px 16px #0a0f1a, -8px -8px 16px #141f3d',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'bounce-cart': 'bounce-cart 0.5s ease',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(255, 90, 95, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(255, 90, 95, 0.6)' },
        },
        'bounce-cart': {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
        },
      },
    },
  },
  plugins: [],
};
