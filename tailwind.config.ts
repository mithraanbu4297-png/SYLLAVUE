import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f4f8",
          100: "#d9e2ec",
          200: "#bcccdc",
          300: "#9fb3c8",
          400: "#829ab1",
          500: "#627d98",
          600: "#486581",
          700: "#334e68",
          800: "#1e3e62",
          900: "#0b192c",
          950: "#060d17",
        },
        brand: {
          blue: "#2563eb",
          "blue-light": "#3b82f6",
          purple: "#7c3aed",
          "purple-light": "#8b5cf6",
          teal: "#0d9488",
          amber: "#d97706",
          emerald: "#059669",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(11, 25, 44, 0.06), 0 2px 6px -1px rgba(11, 25, 44, 0.04)",
        "card-hover": "0 10px 25px -3px rgba(11, 25, 44, 0.12), 0 4px 10px -2px rgba(11, 25, 44, 0.06)",
        glow: "0 0 25px -5px rgba(37, 99, 235, 0.25)",
        "glow-purple": "0 0 25px -5px rgba(124, 58, 237, 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
