import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101820",
        steel: "#3f5666",
        signal: "#d94f30",
        copper: "#b77b3b",
        panel: "#f7f9fb"
      },
      boxShadow: {
        card: "0 12px 30px rgba(16, 24, 32, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
