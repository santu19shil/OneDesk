/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: Object.fromEntries(
        ["background", "foreground", "card", "popover", "primary", "secondary", "muted", "accent", "destructive", "border", "input", "ring"].map((name) => [
          name, ["card", "popover", "primary", "secondary", "muted", "destructive"].includes(name)
            ? { DEFAULT: name === "accent" ? "var(--accent)" : `hsl(var(--${name}))`, foreground: `hsl(var(--${name}-foreground))` }
            : name === "accent" ? "var(--accent)" : `hsl(var(--${name}))`,
        ])
      ),
    },
  },
};
