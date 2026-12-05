import { default as tailwindColors } from "tailwindcss/colors";
import { default as tailwindSpacing } from "tailwindcss/spacing";
import { default as tailwindTypography } from "tailwindcss/typography";

export default {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Designer-focused palette — no generic dashboard gradients
        border: tailwindColors.gray[200],
        input: tailwindColors.gray[300],
        ring: tailwindColors.blue[200],
        background: {
          default: "var(--color-bg-primary)",
          muted: "var(--color-bg-surface)",
        },
        foreground: {
          default: "var(--color-text-primary)",
          muted: "var(--color-text-muted)",
          accent: "var(--color-accent)",
        },
        primary: {
          DEFAULT: "var(--color-accent)",
          foreground: "var(--color-accent-foreground)",
        },
        secondary: {
          DEFAULT: "var(--color-text-muted)",
          foreground: "var(--color-text-primary)",
        },
        destructive: {
          DEFAULT: tailwindColors.red[500],
          foreground: tailwindColors.white,
        },
        muted: {
          DEFAULT: tailwindColors.gray[500],
          foreground: tailwindColors.gray[400],
        },
        accent: {
          DEFAULT: "#0055ff",
          foreground: "#ffffff",
        },
        card: {
          DEFAULT: "var(--color-bg-surface)",
          foreground: "var(--color-text-primary)",
        },
        popover: {
          DEFAULT: "var(--color-bg-primary)",
          foreground: "var(--color-text-primary)",
        },
        card: {
          DEFAULT: "var(--color-bg-surface)",
          foreground: "var(--color-text-primary)",
        },
        tooltip: {
          DEFAULT: "var(--color-text-primary)",
          foreground: "var(--color-bg-primary)",
        },
      },
      borderColor: {
        DEFAULT: "var(--color-border)",
        md: "var(--color-border)",
      },
      fontFamily: {
        // --css-prefix--font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica Neue, Arial, "Noto Sans", sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
        // --css-prefix--font-mono: SF Mono, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        sans: ["system-ui", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "Noto Sans", "sans-serif"],
        mono: ["SF Mono", "Menlo", "Monaco", "Consolas", "Liberation Mono", "monospace"],
      },
      spacing: {
        ...tailwindSpacing,
        // Additional spacing tokens
        section: "1.5rem",
        banner: "2.5rem",
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
      },
      fontWeight: {
        hairline: 1,
        thin: 2,
        light: 3,
        normal: 4,
        medium: 5,
        semibold: 6,
        bold: 7,
        extrabold: 8,
        black: 9,
      },
    },
  },
  plugins: [
    // Only include plugins we need
    tailwindTypography({
      // Customize typography plugin
      className: "prose",
      aliases: {
        italic: ["em", "i"],
      },
    }),
  ],
} satisfies Config;
