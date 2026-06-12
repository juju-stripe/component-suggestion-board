import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        blurple: {
          50: "#EBECFF",
          100: "#E0E1FF",
          200: "#D4D1FF",
          300: "#B0AAFF",
          400: "#8A82FF",
          500: "#4F3DED",
          600: "#4430E0",
          700: "#3D2DD4",
          800: "#2D289A",
          900: "#1A1670",
        },
        surface: {
          page: "#FFFFFF",
          card: "#EBECFF",
          hover: "#E0E1FF",
        },
        text: {
          primary: "#4F3DED",
          secondary: "#6B7280",
          muted: "#9CA3AF",
        },
      },
    },
  },
  plugins: [],
};
export default config;
