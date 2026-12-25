import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      // Every colour is a CSS variable from globals.css, so both themes share one set of names.
      colors: {
        bg: "var(--bg)",
        panel: "var(--panel)",
        ink: "var(--ink)",
        soft: "var(--soft)",
        line: "var(--line)",
        matched: "var(--matched)",
        open: "var(--open)",
        unknown: "var(--unknown)",
        field: {
          DEFAULT: "var(--field)",
          ink: "var(--field-ink)",
          soft: "var(--field-soft)",
          line: "var(--field-line)",
          matched: "var(--field-matched)",
          open: "var(--field-open)",
          unknown: "var(--field-unknown)",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
