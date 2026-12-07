const { fontFamily } = require("tailwindcss/defaultTheme");

// A theme colour from tailwind.css that also takes an opacity: bg-muted/30
const color =
  (name) =>
  ({ opacityValue } = {}) =>
    opacityValue === undefined || String(opacityValue).startsWith("var(")
      ? `var(--${name})`
      : `color-mix(in oklab, var(--${name}) calc(${opacityValue} * 100%), transparent)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Always dark: <html class="dark">
  darkMode: "selector",
  content: [
    "./src/html/**/*.{hbs,html}",
    "./src/js/**/*.{js,jsx,ts,tsx}",
    "./src/styles/**/*.{css,js}",
    "./modules/web-common/**/*.{js,jsx}",
  ],
  theme: {
    // Square corners, like the other sites; "rounded" is for the sites' icons
    borderRadius: {
      none: "0",
      sm: "0",
      DEFAULT: "0.25rem",
      md: "0",
      lg: "0",
      xl: "0",
      full: "9999px",
    },
    extend: {
      fontFamily: {
        // Not plain Helvetica: Windows swaps in Arial for it
        sans: [
          "Helvetica Neue",
          "Inter Tight",
          "Arial",
          ...fontFamily.sans,
        ],
      },

      colors: {
        border: color("border"),
        input: color("input"),
        ring: color("ring"),
        background: color("background"),
        foreground: color("foreground"),
        primary: {
          DEFAULT: color("primary"),
          foreground: color("primary-foreground"),
        },
        brand: {
          DEFAULT: color("brand"),
          foreground: color("brand-foreground"),
          news: {
            DEFAULT: color("brand-news"),
            foreground: color("brand-news-foreground"),
          },
          movies: {
            DEFAULT: color("brand-movies"),
            foreground: color("brand-movies-foreground"),
          },
          cite: {
            DEFAULT: color("brand-cite"),
            foreground: color("brand-cite-foreground"),
          },
          potato: {
            DEFAULT: color("brand-potato"),
            foreground: color("brand-potato-foreground"),
          },
        },
        secondary: {
          DEFAULT: color("secondary"),
          foreground: color("secondary-foreground"),
        },
        destructive: {
          DEFAULT: color("destructive"),
          foreground: color("destructive-foreground"),
        },
        muted: {
          DEFAULT: color("muted"),
          foreground: color("muted-foreground"),
        },
        accent: {
          DEFAULT: color("accent"),
          foreground: color("accent-foreground"),
        },
        popover: {
          DEFAULT: color("popover"),
          foreground: color("popover-foreground"),
        },
        card: {
          DEFAULT: color("card"),
          foreground: color("card-foreground"),
        },
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("@tailwindcss/typography"),
    require("@tailwindcss/container-queries"),
  ],
};
