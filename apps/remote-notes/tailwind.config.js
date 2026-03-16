/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx,js,jsx,html}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: {
          950: "#0a0b0f",
          900: "#0f1117",
          850: "#151720",
          800: "#1a1d2a",
          750: "#212535",
          700: "#2a2f42",
          600: "#3d4260",
          500: "#565c7a",
          400: "#8b90a8",
          300: "#b0b5cc",
          200: "#d4d8e8",
          100: "#ebedf5",
        },
        accent: {
          DEFAULT: "#6366f1",
          light: "#818cf8",
          lighter: "#a5b4fc",
          dark: "#4f46e5",
          darker: "#4338ca",
        },
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.65rem", { lineHeight: "1rem" }],
      },
      boxShadow: {
        "glow-sm": "0 0 12px -3px rgba(99, 102, 241, 0.2)",
        "glow-md": "0 0 24px -4px rgba(99, 102, 241, 0.25)",
        "card": "0 1px 3px rgba(0, 0, 0, 0.3), 0 1px 2px rgba(0, 0, 0, 0.2)",
        "card-hover": "0 8px 30px rgba(0, 0, 0, 0.4), 0 0 1px rgba(99, 102, 241, 0.3)",
      },
    },
  },
  plugins: [],
};
