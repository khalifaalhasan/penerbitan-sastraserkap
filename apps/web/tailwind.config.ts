import sharedConfig from "@repo/tailwind-config"
import type { Config } from "tailwindcss"

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./features/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./constants/**/*.{ts,tsx}",
    "./contexts/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./utils/**/*.{ts,tsx}",
    // We need to append the path to the ui to the content array so that
    // those classes are included correctly.
    "../../packages/ui/src/**/*.{ts,tsx}"
  ],
  presets: [sharedConfig],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)", "Playfair Display", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Space Grotesk", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        serkap: {
          dark: "#0a0a0a",
          panel: "#121212",
          card: "#161616",
          lime: "#ccff00",
          paper: "#f0ede6",
          ink: "#111111",
          muted: "#888888",
          border: "#333333",
        },
      },
      boxShadow: {
        hard: "4px 4px 0px 0px #333333",
        "hard-lime": "4px 4px 0px 0px #ccff00",
        "hard-white": "4px 4px 0px 0px #ffffff",
        "hard-sm": "2px 2px 0px 0px #222222",
      },
    },
  },
} satisfies Config
