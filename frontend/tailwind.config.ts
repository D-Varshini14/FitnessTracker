import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eefdf5",
          100: "#d6f9e3",
          200: "#b0f0cb",
          300: "#7ce3ab",
          400: "#43cd87",
          500: "#1eb26c",
          600: "#128f57",
          700: "#107248",
          800: "#115a3c",
          900: "#0f4a33",
        },
      },
    },
  },
  plugins: [],
};
export default config;
