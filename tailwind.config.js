/**
 * Single source of truth for the Trazos de campo design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention (Botanical Sakura palette):
 *   primary   -> Olive Moss  (#8E8B63) — headings, brand, primary buttons
 *   secondary -> Blush Petal (#EDDADA) — soft rose-cream surfaces & frames
 *   tertiary  -> Pale Matcha (#D6D4AD) — botanical olive blocks, labels, CTAs
 *   accent    -> Dusty Rose  (#CB8587) — highlights, badges, active filters, rings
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
        // Olive Moss (#8E8B63)
        primary: {
          50: "#F7F7F1",
          100: "#EEEDE0",
          200: "#D6D4AD",
          300: "#C2C096",
          400: "#A8A57C",
          500: "#8E8B63",
          600: "#757251",
          700: "#5E5C41",
          800: "#4A4933",
          900: "#3A3928",
          950: "#242318",
        },
        // Blush Petal (#EDDADA)
        secondary: {
          50: "#FCF8F8",
          100: "#F6ECEC",
          200: "#EDDADA",
          300: "#E2C6C6",
          400: "#D6AEAE",
          500: "#C49191",
          600: "#A87474",
          700: "#865A5A",
          800: "#674545",
          900: "#4B3333",
        },
        // Pale Matcha / Olive (#D6D4AD / #8E8B63)
        tertiary: {
          50: "#F9F9F2",
          100: "#EFEFD9",
          200: "#D6D4AD",
          300: "#C1BF95",
          400: "#A7A579",
          500: "#8E8B63",
          600: "#716E4D",
          700: "#5A583D",
          800: "#46442F",
          900: "#353424",
        },
        // Dusty Rose (#CB8587)
        accent: {
          50: "#FBF4F4",
          100: "#F5E5E5",
          200: "#EDDADA",
          300: "#DFAFAF",
          400: "#D4989A",
          500: "#CB8587",
          600: "#B16A6C",
          700: "#915355",
          800: "#724143",
          900: "#563233",
        },
        background: "#FBF7F6",
        surface: "#FFFFFF",
        "surface-muted": "#F3EBEB",
        foreground: "#3A3928",
        muted: "#6E6C4E",
        border: "#E6D5D5",
        success: {
          50: "#F6F6EE",
          100: "#E9E9D5",
          500: "#716E4D",
          600: "#5A583D",
          700: "#46442F",
        },
        warning: {
          50: "#FBF7EE",
          100: "#F2E7CF",
          500: "#A9894C",
          600: "#8A6F3C",
          700: "#6C562F",
        },
        danger: {
          50: "#FBF2F2",
          100: "#F4DEDE",
          500: "#B16A6C",
          600: "#915355",
          700: "#724143",
        },
        info: {
          50: "#F6F6EE",
          100: "#E9E9D5",
          500: "#8E8B63",
          600: "#716E4D",
          700: "#5A583D",
        },
        ink: "#212016",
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
