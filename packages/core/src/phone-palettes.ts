import type { DesignPalette } from "./design-palettes";
import type { Design } from "./designs";

/**
 * The phone's colours in « Le mix » (`docs/plans/PHONE_MIX_PLAN.md`): three
 * pages, each on a ground of its own, one sheet, a pile of three cards. One
 * layout for the four designs, which only choose among these sets.
 *
 * Kept here rather than in the phone app so `phone-palettes.test.ts` can
 * hold every pair that carries words to WCAG AA.
 */

/** A ground, the ink written on it, and the quieter ink for small words. */
export interface Surface {
  ground: string;
  ink: string;
  soft: string;
}

export interface PhonePalette {
  /** The three pages, at rest. */
  month: Surface;
  wealth: Surface;
  ahead: Surface;
  /** The sheet over Mois and Demain, and the dock under everything. */
  sheet: Surface;
  /** What sits on the sheet: a chip, « Modifier », the bar's first part. */
  raised: string;
  /** The pile inside Patrimoine, back to front. */
  savings: Surface;
  property: Surface;
  investments: Surface;
  /** The one button a page leads with, and the « + ». */
  action: { ground: string; ink: string };
  /** « Supprimer », behind a row. */
  danger: { ground: string; ink: string };
}

export const PHONE_PALETTES: Record<Design, PhonePalette> = {
  // The orb's own ramp, from its light to its shadow.
  nuit: {
    month: { ground: "#fa9f55", ink: "#1c120b", soft: "#4c2609" },
    wealth: { ground: "#f4f3f2", ink: "#1c120b", soft: "#5e5049" },
    ahead: { ground: "#ffcfa6", ink: "#1c120b", soft: "#6b4526" },
    sheet: { ground: "#171210", ink: "#fff7f0", soft: "#b5a9a1" },
    raised: "#3a302a",
    savings: { ground: "#ffcfa6", ink: "#1c120b", soft: "#6b4526" },
    property: { ground: "#f6994a", ink: "#1c120b", soft: "#4c2609" },
    investments: { ground: "#b5480f", ink: "#fff7f0", soft: "#ffeadb" },
    action: { ground: "#fa9f55", ink: "#1c120b" },
    danger: { ground: "#f3a08f", ink: "#2a0a04" },
  },
  // Paper, ink and sienna.
  papier: {
    month: { ground: "#9a3412", ink: "#fff8f0", soft: "#f6dcc8" },
    wealth: { ground: "#ebe3d3", ink: "#1c1a17", soft: "#5a5349" },
    ahead: { ground: "#e3bd8f", ink: "#1c1a17", soft: "#54401f" },
    sheet: { ground: "#f6f1e7", ink: "#1c1a17", soft: "#5f584e" },
    raised: "#e5dbc7",
    savings: { ground: "#e3bd8f", ink: "#1c1a17", soft: "#54401f" },
    property: { ground: "#9a3412", ink: "#fff8f0", soft: "#f6dcc8" },
    investments: { ground: "#33271f", ink: "#fbf4e8", soft: "#d3c3af" },
    action: { ground: "#9a3412", ink: "#fff8f0" },
    danger: { ground: "#b42318", ink: "#ffffff" },
  },
  // Lime, pale blue and blue on white.
  bento: {
    month: { ground: "#d4f25c", ink: "#0f1115", soft: "#434b1d" },
    wealth: { ground: "#e9ecf1", ink: "#0f1115", soft: "#505765" },
    ahead: { ground: "#c3cdff", ink: "#0f1115", soft: "#3a4370" },
    sheet: { ground: "#ffffff", ink: "#0f1115", soft: "#535a68" },
    raised: "#e6e9ee",
    savings: { ground: "#d4f25c", ink: "#0f1115", soft: "#434b1d" },
    property: { ground: "#c3cdff", ink: "#0f1115", soft: "#3a4370" },
    investments: { ground: "#2340f5", ink: "#ffffff", soft: "#dfe4ff" },
    action: { ground: "#2340f5", ink: "#ffffff" },
    danger: { ground: "#c42b2b", ink: "#ffffff" },
  },
  // Near-blacks, with the accent as ink and as the last card.
  console: {
    month: { ground: "#1f1f1f", ink: "#fa9842", soft: "#c9b19b" },
    wealth: { ground: "#141414", ink: "#ededed", soft: "#a3a3a3" },
    ahead: { ground: "#2b1d10", ink: "#ffbf75", soft: "#cfae90" },
    sheet: { ground: "#0b0b0b", ink: "#ededed", soft: "#9a9a9a" },
    raised: "#2a2a2a",
    savings: { ground: "#4a2e12", ink: "#ffe3c4", soft: "#dcb78f" },
    property: { ground: "#2e2e2e", ink: "#ededed", soft: "#b9b9b9" },
    investments: { ground: "#fa9842", ink: "#0a0a10", soft: "#43260a" },
    action: { ground: "#fa9842", ink: "#0a0a10" },
    danger: { ground: "#ff7a7a", ink: "#0b0b0b" },
  },
};

/**
 * The neutrals of each design on the phone, laid over the web's (`COLORS` in
 * `apps/mobile/src/theme/tokens.ts`, `DESIGN_PALETTES`), for the screens
 * behind the pages. Nothing there has an edge, so a card must show by its
 * ground alone: where the web's two grounds sit too close, they move apart.
 */
export const PHONE_NEUTRALS: Record<Design, Partial<DesignPalette>> = {
  // The web's near-black is blue, and beside the pages' oranges it read as
  // another app. Same steps, warm.
  nuit: {
    background: "#171210",
    foreground: "#fff7f0",
    card: "#241c18",
    cardForeground: "#fff7f0",
    primary: "#fa9f55",
    primaryHover: "#fbb67d",
    primaryForeground: "#1c120b",
    primaryInk: "#fa9f55",
    primaryRim: "#fa9f55",
    secondary: "#3a302a",
    secondaryForeground: "#fff7f0",
    muted: "#3a302a",
    mutedForeground: "#b5a9a1",
    accent: "#3b2715",
    accentForeground: "#fff7f0",
    border: "rgba(255,247,240,0.10)",
    hairlineStrong: "rgba(255,247,240,0.16)",
  },
  // The page a shade deeper, so the lighter card lifts off it.
  papier: {
    background: "#ece4d4",
    secondary: "#e2d9c6",
    muted: "#e2d9c6",
    mutedForeground: "#5a5349",
  },
  // White tiles on grey already do.
  bento: {},
  console: {
    card: "#1a1a1a",
    secondary: "#2a2a2a",
    muted: "#2a2a2a",
    mutedForeground: "#9f9f9f",
  },
};
