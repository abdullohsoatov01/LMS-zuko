import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";
import plugin from "tailwindcss/plugin";

// Zukko brand "Quyosh": orange #FF6A13, indigo #1D1B4B, light #FFF5EB.
// Dark mode ("Tungi") works by mirroring these palettes through CSS variables:
// in .dark, shade 50 becomes 950, 100 becomes 900, and so on. So bg-zinc-50 turns dark and
// text-zinc-900 turns light without writing dark: variants everywhere.
const FAMILIES = ["zinc", "emerald", "amber", "rose", "violet", "orange", "sky"] as const;
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

// The neutral scale, taken from Zukko himself: milky cream (his muzzle) down to indigo (his glasses).
// It replaces Tailwind's cold grey, so every text, border and hover across the app is in brand colors.
const INK: Record<number, string> = {
  50: "#fffaf4",
  100: "#fcf0e3",
  200: "#f2e2d2",
  300: "#e0cdbd",
  400: "#aaa2bc",
  500: "#6f6a95",
  600: "#545081",
  700: "#3f3c6e",
  800: "#2c2a5c",
  900: "#1d1b4b",
  950: "#12112e",
};
// Orange stays on Zukko's fur color #ff6a13.
const FIRE: Record<number, string> = {
  50: "#fff5eb",
  100: "#ffe8d4",
  200: "#ffcfa8",
  300: "#ffad73",
  400: "#ff8a42",
  500: "#ff6a13",
  600: "#e85a08",
  700: "#c2490a",
  800: "#9a3b10",
  900: "#7c3211",
  950: "#431606",
};
const PALETTES: Record<(typeof FAMILIES)[number], Record<number, string>> = {
  ...(colors as unknown as Record<(typeof FAMILIES)[number], Record<number, string>>),
  zinc: INK,
  orange: FIRE,
};

function rgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function paletteVars(dark: boolean) {
  const vars: Record<string, string> = {};
  for (const family of FAMILIES) {
    SHADES.forEach((shade, i) => {
      const source = dark ? SHADES[SHADES.length - 1 - i] : shade;
      vars[`--c-${family}-${shade}`] = rgb(PALETTES[family][source]);
    });
  }
  return vars;
}

const mirrored = Object.fromEntries(
  FAMILIES.map((family) => [
    family,
    Object.fromEntries(SHADES.map((shade) => [shade, `rgb(var(--c-${family}-${shade}) / <alpha-value>)`])),
  ]),
);

const themed = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-unbounded)", "var(--font-manrope)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        ...mirrored,
        primary: {
          DEFAULT: "#ff6a13",
          hover: "#e85a08",
          text: themed("primary-text"),
          soft: themed("primary-soft"),
          ring: themed("primary-ring"),
        },
        // Day: a white sidebar with indigo text. Night: deep indigo. So the two modes look clearly different.
        sidebar: {
          DEFAULT: themed("sidebar"),
          accent: themed("sidebar-accent"),
          border: themed("sidebar-border"),
          fg: themed("sidebar-fg"),
          muted: themed("sidebar-muted"),
        },
        page: themed("page"),
        surface: themed("surface"),
        hero: themed("hero"),
      },
      boxShadow: {
        card: "0 1px 0 rgb(29 27 75 / 0.04), 0 10px 30px -18px rgb(29 27 75 / 0.25)",
        pop: "0 4px 0 rgb(29 27 75 / 0.9)",
      },
      keyframes: {
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-6px)" },
          "75%": { transform: "translateX(6px)" },
        },
        pop: {
          "0%": { transform: "scale(0.96)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        shake: "shake 0.3s ease-in-out 2",
        pop: "pop 0.2s ease-out",
        float: "float 3s ease-in-out infinite",
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        // .light-scope keeps a page (the login screen) in the light palette even in dark mode.
        ":root, .light-scope": {
          ...paletteVars(false),
          "--page": "255 245 235",
          "--surface": "255 255 255",
          "--primary-text": "194 73 10",
          "--primary-soft": "255 234 219",
          "--primary-ring": "255 201 166",
          "--sidebar": "255 255 255",
          "--sidebar-accent": "255 241 227",
          "--sidebar-border": "242 226 210",
          "--sidebar-fg": "29 27 75",
          "--sidebar-muted": "111 106 149",
          "--hero": "29 27 75",
        },
        // Night: near-black indigo page, indigo cards, and a darker sidebar; the hero is a lighter indigo
        // with a bright orange glow so it still stands out from the cards.
        ".dark": {
          ...paletteVars(true),
          "--page": "11 10 31",
          "--surface": "24 23 62",
          "--primary-text": "255 145 77",
          "--primary-soft": "58 34 48",
          "--primary-ring": "122 53 16",
          "--sidebar": "8 7 24",
          "--sidebar-accent": "29 27 75",
          "--sidebar-border": "44 42 92",
          "--sidebar-fg": "255 245 235",
          "--sidebar-muted": "170 162 188",
          "--hero": "42 40 98",
          "color-scheme": "dark",
        },
      });
    }),
  ],
} satisfies Config;
