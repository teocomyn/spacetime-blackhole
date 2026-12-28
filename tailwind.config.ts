import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// Couleurs du site, source unique : déclarées en hexadécimal pour que Tailwind puisse générer les variantes
// avec opacité (bg-bg-secondary/50…), et publiées en variables CSS pour globals.css.
const PALETTE = {
  "bg-primary": "#050610",
  "bg-secondary": "#0a0d1a",
  "accent-blue": "#3ca0ff",
  "accent-cyan": "#00e5ff",
  "accent-deep": "#3a5f8f",
  "accent-deep-text": "#6d93c4",
  "accent-red": "#ff3c3c",
  "accent-purple": "#b480ff",
  "text-primary": "#e0f0ff",
  "text-secondary": "#8ab8d8",
  "text-muted": "#6a8aa6",
  "text-dim": "#5a8aaa",
};

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ...PALETTE,
        background: PALETTE["bg-primary"],
        foreground: PALETTE["text-primary"],
        "bg-panel": "var(--bg-panel)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "marquee-left": "marquee-left 24s linear infinite",
        "marquee-right": "marquee-right 28s linear infinite",
      },
      keyframes: {
        "marquee-left": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-right": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 30px rgba(60,160,255,0.15)',
        'glow-purple': '0 0 30px rgba(180,100,255,0.15)',
        'glow-active': '0 0 15px rgba(100,180,255,0.5)',
      }
    },
  },
  plugins: [
    plugin(({ addBase, addVariant }) => {
      // Même seuil que la 3D de la section « Conflit » (TALL dans lib/conflictTimeline.ts).
      addVariant("wide", "@media (min-aspect-ratio: 17/20)");
      addVariant("short", "@media (max-height: 480px)");
      addBase({ ":root": Object.fromEntries(Object.entries(PALETTE).map(([name, value]) => [`--${name}`, value])) });
    }),
  ],
};
export default config;
