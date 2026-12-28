import type { TextStyle } from "react-native";
import { Easing, withTiming } from "react-native-reanimated";

import { FIGURE_FACE, TRIM } from "@/theme/tokens";

/**
 * The measures and colours of « Le mix »: the three pages, their sheet and
 * their pile (`docs/plans/PHONE_MIX_PLAN.md`).
 */

export const PAGE = {
  /** The margin either side of everything on a page. */
  gutter: 24,
  /** The page's name and the orb, under the status bar. */
  titleTop: 8,
  titleHeight: 44,
  /** The figure, from the status bar down. */
  figureTop: 48,
  figureHeight: 96,
  /** The line under it, and what is drawn under that. */
  lineTop: 146,
  graphTop: 204,
  /** Where the raised sheet stops, under the small figure. */
  raisedTop: 74,
  /** The corners of a sheet and of a card of the pile. */
  radius: 34,
  /** One card of the pile, put away: its name and its figure. */
  strip: 88,
} as const;

/** The largest a figure is set, and how small a long one may get. */
const FIGURE_MAX = 84;
const FIGURE_MIN = 40;

/**
 * Widths of the face's glyphs, as shares of the size they are set in, read
 * from the font: its tabular digits and signs are all half the size.
 */
const GLYPH: Record<string, number> = {
  ",": 0.232,
  ".": 0.232,
  "%": 0.621,
  "—": 0.651,
};
const SPACE = 0.143;
const DIGIT = 0.5;
/** Pulled together a little: a figure this large reads better tight. */
const TRACKING = -0.02;

/** How wide a figure runs at a size of 1. */
export function figureWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += (GLYPH[char] ?? (/\s/.test(char) ? SPACE : DIGIT)) + TRACKING;
  }
  return width;
}

/**
 * The size a figure is set in to fit a width, from its text alone.
 *
 * Worked out rather than left to `adjustsFontSizeToFit`, which measures
 * after drawing: under a finger the figure changes many times a second, and
 * each value would have landed at a size of its own.
 */
export function figureSize(
  text: string,
  width: number,
  max: number = FIGURE_MAX,
): number {
  // Two points short of the edge, so a rounding never costs the last sign.
  const fits = Math.floor((width - 2) / Math.max(figureWidth(text), 1));
  return Math.max(FIGURE_MIN, Math.min(max, fits));
}

/**
 * How far back a large figure is pulled so its first digit stands on the
 * margin the words under it stand on: the face keeps a little air before
 * each digit, which shows at this size.
 */
export function figureInset(size: number): number {
  return -Math.round(size * 0.048);
}

export function figureStyle(size: number): TextStyle {
  return {
    ...TRIM,
    fontFamily: FIGURE_FACE,
    fontSize: size,
    letterSpacing: size * TRACKING,
    fontVariant: ["tabular-nums"],
  };
}

/**
 * Where the pile of cards starts on a page of this height, and how tall what
 * is drawn between the page's words and the pile can be: none at all under
 * 90, where a line would only be a scratch.
 */
export function pilePlaces(
  height: number,
  top: number,
  cards: number,
): { pileTop: number; graph: number } {
  const from = top + PAGE.graphTop;
  const pileTop = Math.max(from, height - cards * PAGE.strip);
  const room = pileTop - from;
  return { pileTop, graph: room < 90 ? 0 : room };
}

/** How long what the finger let go of takes to settle. */
const SETTLE_MS = 380;
const SETTLE = Easing.out(Easing.poly(4));

/**
 * What the finger let go of settles where it belongs: fast at first, then
 * easing in, never past it. At once under « reduce motion ».
 */
export function settleTo(to: number, reduce: boolean): number {
  "worklet";
  return reduce ? to : withTiming(to, { duration: SETTLE_MS, easing: SETTLE });
}

/** Whether dark glyphs read on a ground: the status bar's, over a page. */
export function readsDark(ground: string): boolean {
  const channel = (at: number) => parseInt(ground.slice(at, at + 2), 16);
  return (
    channel(1) * 0.299 + channel(3) * 0.587 + channel(5) * 0.114 > 140
  );
}

/**
 * Where a page's sheet sits, and how tall what is drawn above it can be, on
 * a page of this height. A small phone gives up some of the drawing before
 * it gives up the sheet's first rows.
 */
export function sheetPlaces(
  height: number,
  top: number,
): { restY: number; raisedY: number; graph: number } {
  const restY = Math.round(height - Math.max(196, height * 0.375));
  return {
    restY,
    raisedY: top + PAGE.raisedTop,
    graph: Math.min(170, Math.max(56, restY - top - PAGE.graphTop - 24)),
  };
}
