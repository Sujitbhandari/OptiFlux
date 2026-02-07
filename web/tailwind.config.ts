import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      colors: {
        terminal: {
          bg: "#0a0a0a",
          green: "#00ff88",
          dim: "#00aa55",
          red: "#ff4444",
          panel: "#111111",
          border: "#1a2a1a",
        },
      },
    },
  },
  plugins: [],
};
export default config;
