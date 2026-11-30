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
        coy: {
          bg: "#0B0B0F",
          card: "#15151E",
          border: "#252533",
          accent: "#FF3B6B",
          accentHover: "#E62E5C",
          gold: "#F5B041",
          muted: "#8E8EA0",
        },
      },
    },
  },
  plugins: [],
};
export default config;
