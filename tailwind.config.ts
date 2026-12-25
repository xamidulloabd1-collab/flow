import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0D12",
        graphite: "#1A1D24",
        warmwhite: "#F5F3EE",
        violet: "#7C5CFF",
        orange: "#FF7A45",
        mint: "#3DDC97",
        signal: "#FF3D71",
      },
      fontFamily: {
        sans: ["Inter", "Geist", "system-ui", "sans-serif"],
      },
      boxShadow: {
        panel: "0 8px 32px rgba(0,0,0,0.35)",
      },
    },
  },
  plugins: [],
};
export default config;
