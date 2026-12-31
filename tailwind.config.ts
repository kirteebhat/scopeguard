import type { Config } from "tailwindcss";

/** Every colour resolves to a CSS variable defined per theme in app/globals.css. */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: token("canvas"),
        surface: { DEFAULT: token("surface"), 2: token("surface-2") },
        elevated: token("elevated"),
        sidebar: token("sidebar"),
        ink: { DEFAULT: token("ink"), 2: token("ink-2"), 3: token("ink-3") },
        faint: token("faint"),
        line: { DEFAULT: token("line"), strong: token("line-strong") },
        divider: token("divider"),
        brand: {
          DEFAULT: token("brand"),
          hover: token("brand-hover"),
          soft: token("brand-soft"),
          ink: token("brand-ink"),
        },
        "on-brand": token("on-brand"),
        accent: { DEFAULT: token("accent"), soft: token("accent-soft"), ink: token("accent-ink") },
        success: { DEFAULT: token("success"), soft: token("success-soft"), ink: token("success-ink") },
        warning: { DEFAULT: token("warning"), soft: token("warning-soft"), ink: token("warning-ink") },
        danger: {
          DEFAULT: token("danger"),
          solid: token("danger-solid"),
          soft: token("danger-soft"),
          ink: token("danger-ink"),
        },
        "on-danger": token("on-danger"),
        chart: {
          baseline: token("chart-baseline"),
          approved: token("chart-approved"),
          pending: token("chart-pending"),
          raised: token("chart-raised"),
          declined: token("chart-declined"),
        },
        stage: { DEFAULT: token("stage"), 2: token("stage-2") },
        "on-stage": { DEFAULT: token("on-stage"), 2: token("on-stage-2") },
        signed: token("signed"),
        unsigned: token("unsigned"),
        paper: token("paper"),
        sun: token("sun"),
        mint: token("mint"),
        frame: token("frame"),
        face: token("face"),
        well: token("well"),
        deep: { DEFAULT: token("deep"), 2: token("deep-2") },
        "on-deep": { DEFAULT: token("on-deep"), 2: token("on-deep-2") },
        overlay: "rgb(var(--overlay) / var(--overlay-alpha))",
      },
      boxShadow: {
        subtle: "var(--shadow-card)",
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
        pop: "var(--shadow-pop)",
        "2xs": "var(--shadow-card)",
        xs: "var(--shadow-card)",
        sm: "var(--shadow-card)",
        md: "var(--shadow-lift)",
        lg: "var(--shadow-lift)",
        xl: "var(--shadow-pop)",
        "2xl": "var(--shadow-pop)",
      },
      borderRadius: {
        md: "8px",
        lg: "12px",
        xl: "14px",
        "2xl": "20px",
        "3xl": "24px",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.2rem" }],
        sm: ["0.9rem", { lineHeight: "1.4rem" }],
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
