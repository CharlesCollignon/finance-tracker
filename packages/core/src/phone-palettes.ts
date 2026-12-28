/**
 * The colours of « Le mix » (`docs/plans/PHONE_MIX_PLAN.md`): three pages,
 * each on a ground of its own, one sheet, three cards inside Patrimoine.
 *
 * The phone reads them from here; the web states them again as the
 * `ground-*` classes of `globals.css`, held to these by
 * `design-parity.test.ts`. Kept in core so `phone-palettes.test.ts` can hold
 * every pair that carries words to WCAG AA.
 */

/** A ground, the ink written on it, and the quieter ink for small words. */
export interface Surface {
  ground: string;
  ink: string;
  soft: string;
}

interface PhonePalette {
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

/** The orb's own ramp, from its light to its shadow. */
export const PHONE_PALETTE: PhonePalette = {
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
};
