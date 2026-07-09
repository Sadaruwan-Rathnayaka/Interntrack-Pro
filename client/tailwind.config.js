/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: "#090d16", // Deep space dark background
          800: "#0f172a", // Card dark blue-gray
          700: "#1e293b", // Slate border/active gray
          600: "#334155", // Mid slate
        },
        primary: {
          500: "#6366f1", // Indigo
          600: "#4f46e5",
          400: "#818cf8",
        },
        success: {
          500: "#10b981", // Emerald
          400: "#34d399",
        },
        warning: {
          500: "#f59e0b", // Amber
          400: "#fbbf24",
        },
        danger: {
          500: "#ef4444", // Rose/Red
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
