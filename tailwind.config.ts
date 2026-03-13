import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg:     "#05080f",
        bg1:    "#090e1a",
        bg2:    "#0d1525",
        bg3:    "#111c30",
        line:   "#1a2840",
        line2:  "#243452",
        acc:    "#00c8ff",
        grn:    "#00e676",
        red:    "#ff3b3b",
        yel:    "#ffd600",
        pur:    "#9c6bff",
      },
      fontFamily: {
        mono: ["IBM Plex Mono", "monospace"],
        sans: ["Barlow", "sans-serif"],
        cond: ["Barlow Condensed", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
