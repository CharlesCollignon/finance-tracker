import type { TextStyle } from "react-native";
import { Easing, withTiming } from "react-native-reanimated";
import {
  PHONE_PALETTES,
  type PhonePalette,
} from "@finance/core/phone-palettes";

import { currentDesign } from "@/theme/designs";

/**
 * The measures and colours of « Le mix »: the three pages, their sheet and
 * their pile (`docs/plans/PHONE_MIX_PLAN.md`). One layout for the four
 * designs, which only change the colours read here.
 */

/** The colours of the design on screen. Read while rendering. */
export function pageColors(): PhonePalette {
  return PHONE_PALETTES[currentDesign()];
}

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

/** The face of the pages' large figures. */
export const CONDENSED = "InstrumentSansCondensed-SemiBold";

/** The largest a figure is set, and how small a long one may get. */
const FIGURE_MAX = 84;
const FIGURE_MIN = 40;

/** Widths of the face's glyphs, as shares of the size they are set in. */
const DIGIT = 0.47;
const SPACE = 0.2;

/** Roughly how wide a figure runs at a size of 1. */
function figureWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += /[\s.,]/.test(char) ? SPACE : DIGIT;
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
export function figureSize(text: string, width: number): number {
  const fits = Math.floor(width / Math.max(figureWidth(text), 1));
  return Math.max(FIGURE_MIN, Math.min(FIGURE_MAX, fits));
}

/**
 * An amount as the condensed face can write it: it has no narrow no-break
 * space, which French puts between thousands, and a borrowed one is twice
 * as wide.
 */
export function condensedAmount(text: string): string {
  return text.replace(/\u202f/g, "\u00a0");
}

export function figureStyle(size: number): TextStyle {
  return {
    fontFamily: CONDENSED,
    fontSize: size,
    letterSpacing: size * -0.02,
    fontVariant: ["tabular-nums"],
  };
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
