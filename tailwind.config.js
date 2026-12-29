/**
 * Single source of truth for the Trazos de campo design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention (Vintage Botanical 3-color palette):
 *   primary   -> Deep Espresso (#4F3D27) — headings, brand, primary buttons
 *   secondary -> Warm Camel    (#AC8C6E) — warm sandy surfaces, borders, frames
 *   tertiary  -> Warm Camel    (#AC8C6E) — subtle blocks, labels, CTAs
 *   accent    -> Dusty Mauve   (#9E7C79) — badges, active filters, rings, highlights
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
        // Deep Espresso (#4F3D27)
        primary: {
          50: "#F7F4F0",
          100: "#EBE4DA",
          200: "#D5C6B3",
          300: "#BA9F82",
          400: "#9A7C5B",
          500: "#7B6144",
          600: "#654E34",
          700: "#59442C",
          800: "#4F3D27",
          900: "#3B2D1C",
          950: "#241B11",
        },
        // Warm Camel (#AC8C6E)
        secondary: {
          50: "#FAF7F4",
          100: "#F3ECE5",
          200: "#E8DBCE",
          300: "#DAC7B3",
          400: "#C5AD94",
          500: "#AC8C6E",
          600: "#937457",
          700: "#785D44",
          800: "#5C4734",
          900: "#433426",
        },
        // Warm Camel / Tan (#AC8C6E) for botanical blocks & metadata
        tertiary: {
          50: "#FAF6F2",
          100: "#F1E8DE",
          200: "#E3D3C2",
          300: "#CEB79F",
          400: "#AC8C6E",
          500: "#927357",
          600: "#775C44",
          700: "#5E4835",
          800: "#493728",
          900: "#36281D",
        },
        // Dusty Mauve (#9E7C79)
        accent: {
          50: "#F7F3F3",
          100: "#EDE5E4",
          200: "#DCCDCC",
          300: "#C7B0AE",
          400: "#B29693",
          500: "#9E7C79",
          600: "#856461",
          700: "#6D504E",
          800: "#553E3D",
          900: "#402E2D",
        },
        background: "#F8F4F0",
        surface: "#FFFFFF",
        "surface-muted": "#EFE8E0",
        foreground: "#4F3D27",
        muted: "#7A634C",
        border: "#E0D2C3",
        success: {
          50: "#F4F5EF",
          100: "#E6E8DA",
          500: "#6E734E",
          600: "#585C3E",
          700: "#444730",
        },
        warning: {
          50: "#FAF4EC",
          100: "#F0E2CD",
          500: "#AC8C6E",
          600: "#8E7054",
          700: "#6F5740",
        },
        danger: {
          50: "#F8F1F0",
          100: "#EEDDD9",
          500: "#9E5C54",
          600: "#824842",
          700: "#663833",
        },
        info: {
          50: "#F7F3F3",
          100: "#EDE4E3",
          500: "#9E7C79",
          600: "#826260",
          700: "#674C4A",
        },
        ink: "#2E2316",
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
