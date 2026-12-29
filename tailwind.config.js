/**
 * Single source of truth for the Trazos de campo design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention (3-color earth palette):
 *   primary   -> Old Street  (#825F53) — headings, brand, primary buttons
 *   secondary -> Cake Mix    (#D6C3B0) — warm sandy cream surfaces & borders
 *   tertiary  -> Ode to Toad (#AEAD95) — muted sage-olive blocks, labels, CTAs
 *   accent    -> Old Street  (#825F53) — highlights, badges, active filters, rings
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
        // Old Street (#825F53)
        primary: {
          50: "#F7F2F0",
          100: "#EDE3DF",
          200: "#DBC7BF",
          300: "#C2A397",
          400: "#A37E70",
          500: "#825F53",
          600: "#6F5046",
          700: "#5C4138",
          800: "#4A342D",
          900: "#3A2923",
          950: "#241915",
        },
        // Cake Mix (#D6C3B0)
        secondary: {
          50: "#FBF8F4",
          100: "#F5EEE6",
          200: "#EBE0D3",
          300: "#E0D1C0",
          400: "#D6C3B0",
          500: "#C2AB94",
          600: "#A88F77",
          700: "#87715D",
          800: "#685647",
          900: "#4D4035",
        },
        // Ode to Toad (#AEAD95)
        tertiary: {
          50: "#F6F6F2",
          100: "#ECECE4",
          200: "#DADAC9",
          300: "#C4C4AF",
          400: "#AEAD95",
          500: "#8F8E75",
          600: "#72715A",
          700: "#5A5A46",
          800: "#464637",
          900: "#35352A",
        },
        // Accent -> Old Street (#825F53)
        accent: {
          50: "#F8F3F1",
          100: "#EEE3DF",
          200: "#DDC7BF",
          300: "#C4A396",
          400: "#A47E70",
          500: "#825F53",
          600: "#6E4F44",
          700: "#5A4037",
          800: "#47322B",
          900: "#362621",
        },
        background: "#F7F2EC",
        surface: "#FFFFFF",
        "surface-muted": "#EFE7DD",
        foreground: "#3A2923",
        muted: "#6E6D58",
        border: "#E0D3C4",
        success: {
          50: "#F4F5EE",
          100: "#E6E8D8",
          500: "#72715A",
          600: "#5B5B47",
          700: "#474737",
        },
        warning: {
          50: "#FAF5EE",
          100: "#F0E4D2",
          500: "#A88454",
          600: "#896A42",
          700: "#6C5334",
        },
        danger: {
          50: "#F8F1EF",
          100: "#EEDDD9",
          500: "#9B5246",
          600: "#7E4137",
          700: "#64332B",
        },
        info: {
          50: "#F5F5F0",
          100: "#E7E7DC",
          500: "#7B7A62",
          600: "#62614E",
          700: "#4C4C3D",
        },
        ink: "#211714",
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
