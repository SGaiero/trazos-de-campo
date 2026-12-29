/**
 * Single source of truth for the Trazos de campo design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention (Alpine Patagonia palette):
 *   primary   -> deep slate (#4B5757) — brand, headings, primary buttons
 *   secondary -> mist / cloud (#A0B2B6 / #C9CECF) — soft cool surfaces, cards
 *   tertiary  -> steel blue (#829EAF) — supporting text, metadata, labels
 *   accent    -> bark brown (#8F7152) — warm earthy dots, rings, highlights
 *   semantic  -> background, surface, foreground, muted, border, success,
 *                warning, danger, info
 *
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Deep Slate (#4B5757)
        primary: {
          50: "#F3F5F5",
          100: "#E4E8E8",
          200: "#CAD2D2",
          300: "#A6B2B2",
          400: "#7E8E8E",
          500: "#637272",
          600: "#4B5757",
          700: "#414C4C",
          800: "#374141",
          900: "#2C3535",
          950: "#1B2121",
        },
        // Cloud Gray / Mist (#C9CECF / #A0B2B6)
        secondary: {
          50: "#F7F9F9",
          100: "#EEF1F2",
          200: "#E1E6E8",
          300: "#C9CECF",
          400: "#B3BFC2",
          500: "#A0B2B6",
          600: "#82959A",
          700: "#66777B",
          800: "#4F5D61",
          900: "#3B4649",
        },
        // Steel Blue (#829EAF)
        tertiary: {
          50: "#F3F6F8",
          100: "#E5ECF0",
          200: "#CBD8DF",
          300: "#A9BCC7",
          400: "#829EAF",
          500: "#668396",
          600: "#506A7B",
          700: "#405563",
          800: "#334450",
          900: "#27353E",
        },
        // Bark Brown (#8F7152)
        accent: {
          50: "#F7F4F0",
          100: "#EDE5DC",
          200: "#DBCBBA",
          300: "#C4AB92",
          400: "#AA8C6D",
          500: "#8F7152",
          600: "#775C41",
          700: "#604A34",
          800: "#4B3A29",
          900: "#392C1F",
        },
        background: "#F4F6F7",
        surface: "#FFFFFF",
        "surface-muted": "#E8ECEE",
        foreground: "#2C3535",
        muted: "#5A6C73",
        border: "#D4DADF",
        success: {
          50: "#F2F6F4",
          100: "#E0EBE6",
          500: "#547A68",
          600: "#426152",
          700: "#334C40",
        },
        warning: {
          50: "#F8F4EE",
          100: "#EFE4D4",
          500: "#A67C4E",
          600: "#87633C",
          700: "#6B4E2F",
        },
        danger: {
          50: "#F8F1F0",
          100: "#EFE0DD",
          500: "#9E4E45",
          600: "#813E37",
          700: "#66312B",
        },
        info: {
          50: "#F2F6F8",
          100: "#E1EBF0",
          500: "#829EAF",
          600: "#648194",
          700: "#4E6676",
        },
        ink: "#161B1B",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: [
          "var(--font-display)",
          "ui-serif",
          "Georgia",
          "Cambria",
          "serif",
        ],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(36, 26, 19, 0.04), 0 8px 24px -12px rgba(36, 26, 19, 0.12)",
        lift: "0 2px 4px rgba(36, 26, 19, 0.05), 0 18px 40px -20px rgba(36, 26, 19, 0.25)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 240ms ease-out both",
        "slide-in": "slide-in 280ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
