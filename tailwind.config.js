/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        sm: var(--radius-sm),
        md: var(--radius-md),
        lg: var(--radius-lg),
        full: var(--radius-full),
      },
      colors: {
        bg: var(--color-bg),
        fg: var(--color-fg),
        card: var(--color-card),
        card_fg: var(--color-card-fg),
        primary: var(--color-primary),
        primary_fg: var(--color-primary-fg),
        secondary: var(--color-secondary),
        secondary_fg: var(--color-secondary-fg),
        muted: var(--color-muted),
        muted_fg: var(--color-muted-fg),
        accent: var(--color-accent),
        accent_fg: var(--color-accent-fg),
        destructive: var(--color-destructive),
        border: var(--color-border),
        input: var(--color-input),
        ring: var(--color-ring),
      },
      boxShadow: {
        sm: var(--shadow-md),
        md: var(--shadow-lg),
        lg: var(--shadow-xl),
      },
      transitionProperty: {
        DEFAULT: "var(--transition-fast)",
        fast: "var(--transition-fast)",
        normal: "var(--transition-normal)",
      },
      transitionTimingFunction: {
        DEFAULT: "cubic-bezier(0.4, 0, 0.2, 1)",
        easeOut: "cubic-bezier(0, 0, 0.2, 1)",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"),
    require("@tailwindcss/forms"),
    require("@tailwindcss/line-clamp"),
  ],
}