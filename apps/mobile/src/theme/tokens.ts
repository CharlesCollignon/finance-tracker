import type { TextStyle } from "react-native";

/**
 * Pluclair design tokens, drawn from the orb and the ground it sits on.
 * Kept as plain JS for React Navigation / inline styles.
 */

/**
 * The phone's one palette, for the screens behind the three pages; the pages
 * have their own grounds beside it (`@finance/core/phone-palettes`).
 *
 * The web's « Nuit » with its neutrals warmed: its blue near-black, beside the
 * pages' oranges, read as another app. The colours that mean something —
 * success, info, destructive, warning — stay the web's, and a test holds them
 * to it (`design-parity.test.ts`). `global.css` states these same values for
 * the classes; the same test holds the two together.
 */
export const COLORS = {
  background: "#171210",
  foreground: "#fff7f0",
  // A shade off the ground: nothing has an edge, so a card shows by this alone.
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
  success: "#34d399",
  successForeground: "#0a0a10",
  info: "#22d3ee",
  infoForeground: "#0a0a10",
  destructive: "#f87171",
  destructiveForeground: "#0a0a10",
  // Amber, and deliberately not the orange `primary`: this marks a row waiting
  // on a decision, and at 8px it has to be told apart from both the accent and
  // the salmon `destructive` already sitting on the amount in the same row. It
  // was orange while the accent was gold; the two traded places on 2026-10-26.
  warning: "#fbbd23",
  warningForeground: "#0a0a10",
  border: "rgba(255,247,240,0.10)",
  hairlineStrong: "rgba(255,247,240,0.16)",
} as const;

/**
 * Charts: gold-anchored but still categorical, and spread on lightness as
 * well as hue. The closest pair stays 17 ΔE apart under protanopia,
 * deuteranopia and tritanopia; the palette this replaced fell to 5.4.
 */
export const CHART_COLORS = [
  "#d8a041",
  "#b05645",
  "#9fd08b",
  "#43acc7",
  "#968d88",
] as const;

/**
 * Icon sizes. Vector icons took ten different inline literals across the app
 * (11, 12, 13, 14, 15, 16, 18, 20, 22, 28), which is enough spread that no two
 * screens shared a rhythm. These are the whole scale; `size={13}` at a call
 * site is what this replaces.
 *
 * Two-point steps at the small end, because a single point is a visible
 * difference on a 14pt glyph and a meaningless one on a 28pt glyph.
 */
/**
 * The type scale, as style objects rather than `text-*` classes.
 *
 * Tailwind's size utilities set lineHeight along with fontSize, and on Android
 * that clipped the taller glyphs of this font — the header title already sets
 * its size through `style` for exactly that reason. So the display sizes live
 * here, where lineHeight stays unset and the platform uses the font's own
 * metrics.
 *
 * `tabular-nums` is not decoration on the numeric entries: proportional digits
 * change width as a figure animates, so a counting amount visibly jitters and
 * a right-aligned column of them never settles.
 */
/**
 * The face every large figure is set in, whatever the colours: the condensed
 * cut the three pages use, where an amount can be large and still fit. Named
 * in one token with the size and the tracking, so a figure cannot pick up
 * some of the treatment and miss the rest. React Native takes the exact
 * registered family (`src/app/_layout.tsx`).
 */
export const FIGURE_FACE = "InstrumentSansCondensed-SemiBold";

export const TYPE: Record<"hero" | "figure" | "micro", TextStyle> = {
  /** The one figure that owns a screen. */
  hero: {
    fontFamily: FIGURE_FACE,
    fontSize: 60,
    letterSpacing: -1.2,
    fontVariant: ["tabular-nums"],
  },
  /** Card-level amounts, one step under the hero. */
  figure: {
    fontFamily: FIGURE_FACE,
    fontSize: 40,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
  },
  /** Timestamps, units, the line under a figure. */
  micro: { fontSize: 13, lineHeight: 18 },
};

/**
 * On every text the app draws. Android pads a line to its font's tallest and
 * deepest glyphs, which are not the same distance from the capitals: beside
 * an icon or inside a button, words sat up to a thirtieth of their size too
 * high. Without that padding the capitals stand in the middle of the line, to
 * the hundredth, in every weight of Instrument Sans.
 */
export const TRIM: TextStyle = { includeFontPadding: false };

/**
 * What is typed in a field: the app's face, which an input does not take from
 * anywhere by itself, and no line height, which on Android pushes the caret
 * and the words off the field's middle.
 */
export const FIELD_TEXT: TextStyle = {
  ...TRIM,
  fontFamily: "InstrumentSans-Regular",
  fontSize: 17,
};

/** Digits that hold their column. Spread onto any Text showing an amount. */
export const TABULAR: TextStyle = { fontVariant: ["tabular-nums"] };

/**
 * The same four radius roles the classes carry, for the places a class cannot
 * reach: a `StyleSheet` object, a `<Blur>`'s own style prop, an animated view.
 *
 * The counterpart is `borderRadius` in `apps/mobile/tailwind.config.js`, the
 * way `TYPE` here and `lib/type-scale.ts` on the web are counterparts — the
 * numbers are stated twice because one file is consumed by Tailwind and the
 * other by React Native, and neither can import the other. They must agree.
 *
 * Before this, those call sites held 4, 12, 24, 28 and 999 as literals, which
 * is how the phone ended up drawing a corner the classes had no word for.
 */
export const RADIUS = {
  /** Buttons, inputs, chips, menu rows — anything you press. */
  control: 16,
  /** A surface holding content. */
  card: 24,
  /** What comes up over a screen: a sheet's top corners, a dialog. */
  sheet: 34,
  /** Fully round: a bar's fill, a dot, the quick-add button. */
  pill: 999,
} as const;

export const ICON = {
  /** Inline with muted xs text — status dots, chevrons in dense rows. */
  xs: 14,
  /** Inline with sm text — row affordances. */
  sm: 16,
  /** Default: buttons, list leading icons. */
  md: 20,
  /** Section headers, sheet handles. */
  lg: 22,
  /** Primary controls, tab bar. */
  xl: 24,
  /** Empty states and the one-off large mark. */
  hero: 32,
} as const;
