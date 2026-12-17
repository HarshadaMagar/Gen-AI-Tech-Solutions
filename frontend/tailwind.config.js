/** @type {import('tailwindcss').Config} */
export default {
  content: ["./frontend/index.html", "./frontend/src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          page: "rgb(var(--color-page) / <alpha-value>)",
          section: "rgb(var(--color-section) / <alpha-value>)",
          surface: "rgb(var(--color-surface) / <alpha-value>)",
          border: "rgb(var(--color-border) / <alpha-value>)",
          dark: "rgb(var(--color-dark) / <alpha-value>)",
          gold: "rgb(var(--color-gold) / <alpha-value>)",
          "gold-hover": "rgb(var(--color-gold-hover) / <alpha-value>)",
          "gold-text": "rgb(var(--color-gold-text) / <alpha-value>)",
          highlight: "rgb(var(--color-highlight) / <alpha-value>)",
          green: "rgb(var(--color-green) / <alpha-value>)",
          text: "rgb(var(--color-text) / <alpha-value>)",
          muted: "rgb(var(--color-muted) / <alpha-value>)",
          success: "rgb(var(--color-success) / <alpha-value>)",
          error: "rgb(var(--color-error) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
        sketch: ["Caveat", "cursive"],
      },
    },
  },
  plugins: [],
};
