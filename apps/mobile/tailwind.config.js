/** @type {import('tailwindcss').Config} */

/** Token colors resolve per color scheme via the variables in src/global.css. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    // @finance/core ships class names (TYPE_AMOUNT_CLASS), so it has to be
    // scanned too. Without it text-info was never generated and investment
    // amounts fell back to the platform default — black.
    "../../packages/core/src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        background: token("background"),
        foreground: token("foreground"),
        card: {
          DEFAULT: token("card"),
          foreground: token("card-foreground"),
        },
        primary: {
          DEFAULT: token("primary"),
          hover: token("primary-hover"),
          foreground: token("primary-foreground"),
          ink: token("primary-ink"),
          rim: token("primary-rim"),
        },
        secondary: {
          DEFAULT: token("secondary"),
          foreground: token("secondary-foreground"),
        },
        muted: {
          DEFAULT: token("muted"),
          foreground: token("muted-foreground"),
        },
        accent: {
          DEFAULT: token("accent"),
          foreground: token("accent-foreground"),
        },
        success: {
          DEFAULT: token("success"),
          foreground: token("success-foreground"),
        },
        info: {
          DEFAULT: token("info"),
          foreground: token("info-foreground"),
        },
        destructive: {
          DEFAULT: token("destructive"),
          foreground: token("destructive-foreground"),
        },
        // Orange, and deliberately not the gold `primary`: this marks a row
        // waiting on a decision, and at 8px it has to be told apart from both
        // the tan accent and the salmon `destructive` already sitting on the
        // amount in the same row.
        warning: {
          DEFAULT: token("warning"),
          foreground: token("warning-foreground"),
        },
        // Hairlines are always translucent; the channels flip per scheme.
        // 0.10, matching COLORS.border in theme/tokens.ts. The class had been
        // 0.08 while the imperative token was 0.10, so a hairline drawn from
        // JS sat a shade darker than the one beside it drawn from a class.
        border: "rgb(var(--border) / 0.10)",
        // 0.16, matching COLORS.hairlineStrong in theme/tokens.ts. This had
        // been 0.14 while the imperative token was 0.16 — the same class-vs-JS
        // split the border above it already had to be fixed for.
        "hairline-strong": "rgb(var(--hairline-strong) / 0.16)",
        // What sets something apart inside a card or on the page, now that
        // nothing has an edge: a wash of the ink, so it shows on any ground.
        well: "rgb(var(--foreground) / 0.07)",
      },
      borderRadius: {
        DEFAULT: "10px",
        sm: "6px",
        md: "10px",
        lg: "12px",
        // Surfaces, named by role rather than by size (`theme/tokens.ts`
        // states the same three for style props, and a test holds them
        // together): what sits on a page, what comes up over it, and what a
        // finger presses inside either.
        card: "24px",
        sheet: "34px",
        control: "16px",
        none: "0px",
      },

      // The inset a surface gives its contents, matching the web's
      // `--spacing-card` and `--spacing-row`. 20px is what this client had
      // already converged on by itself — `p-5` in 36 of its 54 surface
      // paddings — so this names the phone's own habit and asks the web to
      // meet it, rather than the other way round.
      spacing: {
        card: "20px",
        row: "12px",
      },
      // The type scale. Nothing is read under 13, and what a screen says is
      // read at 15 or 17: the sizes the three pages set themselves in. The
      // same figures are in `lib/blur-text.ts`, for an amount drawn hidden.
      fontSize: {
        xs: ["13px", "18px"],
        sm: ["15px", "21px"],
        base: ["17px", "24px"],
        lg: ["19px", "25px"],
        xl: ["21px", "27px"],
        "2xl": ["24px", "30px"],
      },
      fontFamily: {
        sans: ["InstrumentSans-Regular"],
        mono: ["IBMPlexMono-Regular"],
        logo: ["Orbit"],
      },
    },
  },
  plugins: [],
};
