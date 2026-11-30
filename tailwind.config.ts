import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        eco: {
          green: "#2F7D4F",
          greenLight: "#EAF3EE",
          green50: "#EEF6F0",
          green700: "#245C3B",
          green800: "#1D4B31",
          green900: "#173D28",
          brown: "#8C6A48",
          amber: "#E08A2E",
          amber700: "#B9691B",
          amber50: "#FBF1E1",
          bg: "#F7F3EA",
          ink: "#20242B",
          ink2: "#3D444C",
          muted: "#6B7264",
          muted2: "#8A8F83",
          line: "#E9E2D2",
          lineSoft: "#F1EBDE",
          disabled: "#767C85",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(32,36,43,.03), 0 14px 34px -24px rgba(32,36,43,.22)",
        pop: "0 18px 44px -18px rgba(32,36,43,.32)",
      },
      borderRadius: {
        card: "14px",
        cardLg: "18px",
      },
      fontFamily: {
        sans: ["PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans SC", "system-ui", "sans-serif"],
        display: ["Songti SC", "STSong", "Noto Serif SC", "Source Han Serif SC", "SimSun", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
