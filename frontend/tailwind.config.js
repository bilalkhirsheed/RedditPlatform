export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",

        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",

        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",

        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",

        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",

        destructive: "hsl(var(--destructive))",
        "destructive-foreground": "hsl(var(--destructive-foreground))",

        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",

        // Your custom brand colors:
        "trust-blue": "hsl(var(--trust-blue))",
        "explorer-teal": "hsl(var(--explorer-teal))",
        "sunset-coral": "hsl(var(--sunset-coral))",
        "soft-gold": "hsl(var(--soft-gold))",
        "warm-sand": "hsl(var(--warm-sand))",
        "slate-gray": "hsl(var(--slate-gray))",
        "mist-blue": "hsl(var(--mist-blue))",
      },

      borderRadius: {
        DEFAULT: "var(--radius)",
      },
    },
  },
  plugins: [],
};
