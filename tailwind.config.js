/**
 * Single source of truth for the Pi cookies design system.
 *
 * The project runs Tailwind CSS v4, which is CSS-first by default. We keep the
 * JS config (loaded from `app/globals.css` with `@config`) because it gives us
 * one typed, scalable palette that can be changed in a single place.
 *
 * Naming convention:
 *   primary   -> coffee / brown (brand, primary actions)
 *   secondary -> cream / sand (surfaces, soft contrast)
 *   tertiary  -> taupe / warm grey (supporting text, dividers)
 *   accent    -> caramel / amber (highlights, prices, focus rings)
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
        primary: {
          50: "#FBF7F2",
          100: "#F4EBE0",
          200: "#E7D6C2",
          300: "#D5B99C",
          400: "#BE9673",
          500: "#A27653",
          600: "#865B3D",
          700: "#6B462F",
          800: "#503425",
          900: "#37241A",
          950: "#211510",
        },
        secondary: {
          50: "#FFFDF9",
          100: "#FCF8F0",
          200: "#F7EFE1",
          300: "#EFE1CB",
          400: "#E2CDAE",
          500: "#D3B689",
          600: "#BC9866",
          700: "#99784E",
          800: "#765B3C",
          900: "#584430",
        },
        tertiary: {
          50: "#FAF9F7",
          100: "#F2F0EC",
          200: "#E6E2DB",
          300: "#D2CCC2",
          400: "#B4ABA0",
          500: "#958A7D",
          600: "#796F63",
          700: "#61584E",
          800: "#4C453D",
          900: "#3A342E",
        },
        accent: {
          50: "#FFF8ED",
          100: "#FDECD3",
          200: "#FAD6A5",
          300: "#F6BA6D",
          400: "#F29A3C",
          500: "#E97C16",
          600: "#CE610D",
          700: "#AA490E",
          800: "#883912",
          900: "#6E3012",
        },
        background: "#FBF7F1",
        surface: "#FFFFFF",
        "surface-muted": "#F6EFE6",
        foreground: "#241A13",
        muted: "#7A6A5D",
        border: "#E8DCCD",
        success: {
          50: "#F2F8F1",
          100: "#E1EFDE",
          500: "#4F7D45",
          600: "#3E6536",
          700: "#31502B",
        },
        warning: {
          50: "#FFF9EB",
          100: "#FDF0CC",
          500: "#B7791F",
          600: "#966018",
          700: "#754A14",
        },
        danger: {
          50: "#FDF1EF",
          100: "#FAE0DC",
          500: "#B4443A",
          600: "#96352D",
          700: "#772A24",
        },
        info: {
          50: "#F1F6FA",
          100: "#E0ECF5",
          500: "#3D6E8F",
          600: "#315A75",
          700: "#28495E",
        },
        ink: "#0F0B08",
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
