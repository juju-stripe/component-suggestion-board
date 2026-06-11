import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        blurple: {
          50: "#F6F5FF",
          100: "#EEEDFF",
          200: "#D4D1FF",
          300: "#B0ABFF",
          400: "#8A82FF",
          500: "#635BFF",
          600: "#5046E5",
          700: "#3D35C2",
          800: "#2D289A",
          900: "#1A1670",
        },
        stripe: {
          navy: "#0A2540",
          slate: "#425466",
          cyan: "#80E9FF",
          green: "#33D6A6",
          bg: "#F6F9FC",
        },
      },
    },
  },
  plugins: [],
};
export default config;
