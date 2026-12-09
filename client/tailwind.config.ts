import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#07090E",
        surface: "#0E1118",
        "surface-elevated": "#151A24",
        mist: {
          warm: "#EAD0B8",
          soft: "#F6E6D6",
        },
        gold: {
          DEFAULT: "#E8B878",
          soft: "#F3D3A3",
          deep: "#C58E47",
        },
        aurora: {
          emerald: "#4ADE80",
          teal: "#2DD4BF",
          sage: "#34D399",
        },
        ink: {
          primary: "#F3EFEA",
          muted: "#9C968E",
        },
        danger: "#EF4444",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      backgroundImage: {
        "golden-horizon":
          "linear-gradient(180deg, #EAD0B8 0%, #F6E6D6 55%, #16151B 100%)",
        "obsidian-radial":
          "radial-gradient(ellipse 80% 50% at 50% -20%, rgba(232, 184, 120, 0.16), transparent)",
        "card-sheen":
          "linear-gradient(180deg, rgba(232, 184, 120, 0.06) 0%, rgba(255,255,255,0) 100%)",
      },
      boxShadow: {
        gold: "0 0 42px -10px rgba(232, 184, 120, 0.42)",
        aurora: "0 0 32px -10px rgba(74, 222, 128, 0.35)",
        glass: "0 24px 64px -16px rgba(0, 0, 0, 0.72)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.88" },
        },
      },
      animation: {
        shimmer: "shimmer 4.5s linear infinite",
        "pulse-slow": "pulseSlow 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
