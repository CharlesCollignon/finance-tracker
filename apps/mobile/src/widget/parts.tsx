"use no memo";
// The widget library calls these components as plain functions, outside React:
// what the React Compiler puts in one (a hook) throws there, and the widget
// stays an empty box. Every file here that holds a component says so
// (`widget-faces.test.ts` checks it).

import { PixelRatio } from "react-native";
import {
  FlexWidget,
  SvgWidget,
  TextWidget,
  type ColorProp,
} from "react-native-android-widget";

import { withAlpha } from "@/components/add/kind-ink";
import { FIGURE_FACE } from "@/theme/tokens";
import { figureWidth } from "@/theme/pages";

/**
 * What the three widgets are drawn with (`docs/how-pluclair-works.md`).
 *
 * The library lays views out itself, once, for the size Android gives the
 * widget: nothing measures and nothing scrolls. So a text is sized here from
 * its length, and each widget decides from its height what it has room for.
 *
 * Margins are each text's own (`left`), never the padding of what holds it:
 * Android cuts what is drawn at a padding, and the blur of a hidden amount
 * spreads past its words.
 */

/** Android's own corner for a widget; it cuts a squarer one to it. */
export const RADIUS = 28;

/** What Android gives the widget, in points. */
export interface WidgetSize {
  width: number;
  height: number;
}

/** A colour as the library's types want it. */
export const ink = (color: string) => color as ColorProp;

/**
 * The reader's text size, up to what a box that cannot grow has room for.
 * Sizes are given already scaled, so the library must not scale them again.
 */
const textScale = () => Math.min(1.2, Math.max(0.9, PixelRatio.getFontScale()));

/**
 * How wide the text face's letters run at a size of 1, read from the font and
 * rounded up: a line thought too short would lose its last word.
 */
const LETTERS: readonly [RegExp, number][] = [
  [/\s/, 0.2],
  [/[ijlI.,:'’]/, 0.28],
  [/[frt1J]/, 0.44],
  [/[wmMW]/, 0.95],
  [/[A-ZÀ-Ý€%]/, 0.75],
];
const LETTER = 0.61;
/** A line of text, from the top of its tallest glyph to the foot of its lowest. */
const LINE = 1.31;
/** Any smaller, and it is there without being read. */
const SMALLEST = 10;

function wordsWidth(text: string): number {
  let width = 0;
  for (const char of text) {
    width += LETTERS.find(([like]) => like.test(char))?.[1] ?? LETTER;
  }
  return width;
}

/** The size words are set in to stay on one line of this width. */
export function wordsSize(text: string, size: number, room: number): number {
  const fits = room / Math.max(1, wordsWidth(text));
  return Math.max(SMALLEST, Math.min(size * textScale(), fits));
}

/** How tall words of this size are, on so many lines. */
export function wordsHeight(size: number, lines = 1): number {
  return Math.ceil(size * LINE * lines);
}

/** How many lines words of this size take in this width, a word at a time. */
export function wordsLines(text: string, size: number, room: number): number {
  let lines = 1;
  let at = 0;
  for (const word of text.split(" ")) {
    const width = wordsWidth(word) * size;
    if (at > 0 && at + width > room) {
      lines += 1;
      at = 0;
    }
    at += width + 0.2 * size;
  }
  return lines;
}

export function Words({
  text,
  size,
  color,
  strong = false,
  lines = 1,
  left = 0,
  top = 0,
  width,
}: {
  text: string;
  /** Already scaled: `wordsSize`. */
  size: number;
  color: string;
  strong?: boolean;
  lines?: number;
  left?: number;
  top?: number;
  /** Where it turns to the next line; its own length without one. */
  width?: number;
}) {
  return (
    <TextWidget
      text={text}
      maxLines={lines}
      truncate="END"
      allowFontScaling={false}
      style={{
        // The weight is in the face; asked for as well, older phones thicken it.
        fontFamily: strong ? "InstrumentSans-SemiBold" : "InstrumentSans-Medium",
        fontSize: size,
        color: ink(color),
        marginLeft: left,
        marginTop: top,
        ...(width === undefined ? {} : { width }),
      }}
    />
  );
}

/** How far a hidden amount's blur spreads past it, as a share of its size. */
const HALO = 0.26;

/**
 * The size an amount is set in to fit a width, its blur in it when it is
 * hidden: never cut, only smaller.
 */
export function amountSize(
  text: string,
  max: number,
  room: number,
  hidden = false,
): number {
  const width = Math.max(1, figureWidth(text)) + (hidden ? HALO : 0);
  return Math.max(12, Math.min(max, Math.floor((room - 2) / width)));
}

/**
 * An amount in the condensed face, as tall as its size: the air Android keeps
 * over and under the digits is taken back, so what is above and below stands
 * where it is drawn. Hidden, only its blur is there, as in the app
 * (`lib/blur-text.ts`), of a stand-in that is not the amount.
 */
export function Amount({
  text,
  size,
  color,
  hidden,
  left = 0,
  top = 0,
}: {
  text: string;
  size: number;
  color: string;
  hidden: boolean;
  left?: number;
  top?: number;
}) {
  // The blur is cut at the text's own edges: room for it, taken back outside.
  const halo = hidden ? Math.max(5, Math.round(size * HALO)) : 0;
  return (
    <TextWidget
      text={text}
      maxLines={1}
      allowFontScaling={false}
      style={{
        fontFamily: FIGURE_FACE,
        fontSize: size,
        letterSpacing: size * -0.02,
        color: ink(hidden ? withAlpha(color, 0) : color),
        marginTop: top - Math.round(size * 0.13),
        marginBottom: -Math.round(size * 0.18),
        // The face keeps a little air before a digit, which shows large.
        marginLeft: left - halo - Math.round(size * 0.04),
        paddingHorizontal: halo,
        ...(hidden
          ? {
              // Just short of opaque: Android gives an opaque shadow the
              // alpha of its words, and those are transparent.
              textShadowColor: ink(withAlpha(color, 0.94)),
              textShadowRadius: halo,
              textShadowOffset: { width: 0, height: 0 },
            }
          : {}),
      }}
    />
  );
}

/** The « + »: the add sheet, over the app. */
export function AddButton({
  label,
  size,
  ground,
  color,
}: {
  label: string;
  /** Across: the target itself, so never much under a finger's. */
  size: number;
  ground: string;
  color: string;
}) {
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "pluclair://add" }}
      accessibilityLabel={label}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: ink(ground),
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <SvgWidget
        svg={`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 4.5V19.5M4.5 12H19.5" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/></svg>`}
        style={{ width: 24, height: 24 }}
      />
    </FlexWidget>
  );
}

/**
 * What stands where a figure would, when there is none to show: as many lines
 * as it takes, smaller when they are more than the height holds.
 */
export function Note({
  text,
  size,
  color,
  left,
  width,
  height,
}: {
  text: string;
  size: number;
  color: string;
  left: number;
  width: number;
  height: number;
}) {
  let set = size * textScale();
  while (
    set > SMALLEST &&
    wordsHeight(set, wordsLines(text, set, width)) + NOTE_TOP > height
  ) {
    set -= 0.5;
  }
  return (
    <Words
      text={text}
      size={set}
      color={color}
      lines={wordsLines(text, set, width) + 1}
      left={left}
      top={NOTE_TOP}
      width={width}
    />
  );
}

const NOTE_TOP = 5;
