/**
 * Single source of truth for the Trazos de campo design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention (Deep Teal, Sage & Terracotta palette):
 *   primary   -> Midnight / Forest Teal (#0F2C3D / #2D4F56) — headings, brand, primary buttons
 *   secondary -> Warm Sand (#D4C8B5) — soft linen surfaces, borders, frames
 *   tertiary  -> Eucalyptus / Sage (#547A6E / #A6B7A1) — botanical blocks, labels, CTAs
 *   accent    -> Terracotta / Chestnut (#C4936A / #6E4E3D) — badges, active filters, rings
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
        // Midnight Teal (#0F2C3D) & Forest Teal (#2D4F56)
        primary: {
          50: "#F1F5F6",
          100: "#DCE6E8",
          200: "#B8CDD1",
          300: "#8BAAB0",
          400: "#5A8087",
          500: "#3D656D",
          600: "#2D4F56",
          700: "#224148",
          800: "#173642",
          900: "#0F2C3D",
          950: "#091C27",
        },
        // Warm Sand (#D4C8B5)
        secondary: {
          50: "#FAF8F4",
          100: "#F2EDE5",
          200: "#E7DFD3",
          300: "#DDD4C6",
          400: "#D4C8B5",
          500: "#BEAF98",
          600: "#A3937B",
          700: "#827460",
          800: "#635848",
          900: "#473F33",
        },
        // Eucalyptus (#547A6E) & Sage Mist (#A6B7A1)
        tertiary: {
          50: "#F3F6F3",
          100: "#E6ECE5",
          200: "#CFDAD0",
          300: "#B8C7B6",
          400: "#A6B7A1",
          500: "#789786",
          600: "#547A6E",
          700: "#426258",
          800: "#334D45",
          900: "#253933",
        },
        // Terracotta (#C4936A) & Chestnut (#6E4E3D)
        accent: {
          50: "#FAF4EE",
          100: "#F2E4D6",
          200: "#E6CAAE",
          300: "#D9B18C",
          400: "#CEA27B",
          500: "#C4936A",
          600: "#A87752",
          700: "#895E42",
          800: "#6E4E3D",
          900: "#533A2D",
        },
        background: "#F6F2EC",
        surface: "#FFFFFF",
        "surface-muted": "#EDE6DA",
        foreground: "#0F2C3D",
        muted: "#547A6E",
        border: "#D4C8B5",
        success: {
          50: "#F1F6F3",
          100: "#DCE8E2",
          500: "#547A6E",
          600: "#426258",
          700: "#334D45",
        },
        warning: {
          50: "#FAF4EC",
          100: "#F2E3CC",
          500: "#C4936A",
          600: "#A3744F",
          700: "#6E4E3D",
        },
        danger: {
          50: "#F9F1EE",
          100: "#EFDDD6",
          500: "#9E5340",
          600: "#804233",
          700: "#663428",
        },
        info: {
          50: "#F0F5F6",
          100: "#DAE5E8",
          500: "#2D4F56",
          600: "#224047",
          700: "#17323A",
        },
        ink: "#0A1D28",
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
