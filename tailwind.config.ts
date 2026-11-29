import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        eco: {
          green: "#2F7D4F",
          greenLight: "#EAF3EE",
          brown: "#8C6A48",
          amber: "#E08A2E",
          bg: "#FBF8F2",
          ink: "#23272E",
          muted: "#5F6672",
          disabled: "#767C85",
        },
      },
      boxShadow: {
        card: "0 2px 12px rgba(0,0,0,.06)",
      },
      fontFamily: {
        sans: ["system-ui", "PingFang SC", "Microsoft YaHei", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
