import { StyleSheet, type StyleProp, type TextStyle } from "react-native";

import { withAlpha } from "@/components/add/kind-ink";
import { isTextColorClass } from "@/lib/text-class";
import { COLORS, FIGURE_FACE } from "@/theme/tokens";

/**
 * The privacy blur: an amount stays where it is, out of focus.
 *
 * React Native's own blur only draws from Android 12 and not at all on an
 * iPhone, where a hidden amount would be shown in clear. So what is drawn is
 * the words' shadow with the words left out, which every phone can do. And
 * what is blurred is never the amount: each digit is an 8, so nothing can be
 * guessed from a smudge or read from a screenshot.
 */

/**
 * What a hidden amount reads as inside a sentence, and to anyone listening.
 * `Text` draws it as a blurred figure wherever it finds it.
 */
export const MASK = "••••••";

/** The figure drawn in a sentence in place of `MASK`. */
export const MASK_FIGURE = "8\u202F888\u00A0€";

/** An amount with nothing left in it but its shape. */
export function standIn(text: string): string {
  return text.replace(/\d/g, "8");
}

const CLASS_SIZE: Record<string, number> = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
};

/** The size and the colour a text is about to be drawn in. */
function drawnIn(
  classes: string,
  style: StyleProp<TextStyle>,
): { size: number; ink: string } {
  const flat = StyleSheet.flatten(style) ?? {};
  let size = 16;
  let ink: string = COLORS.foreground;
  for (const token of classes.split(/\s+/)) {
    const named = /^text-(?:\[([\d.]+)px\]|(xs|sm|base|lg|[2-5]?xl))$/.exec(token);
    if (named) {
      size = named[1] ? Number(named[1]) : (CLASS_SIZE[named[2]!] ?? size);
    } else if (isTextColorClass(token)) {
      const key = token
        .slice(5)
        .split("/")[0]!
        .replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
      ink = COLORS[key as keyof typeof COLORS] ?? ink;
    }
  }
  return {
    size: typeof flat.fontSize === "number" ? flat.fontSize : size,
    ink: typeof flat.color === "string" ? flat.color : ink,
  };
}

/** The style that leaves only the blur of a text. */
export function blurStyle(
  classes: string,
  style: StyleProp<TextStyle>,
): TextStyle {
  const { size, ink } = drawnIn(classes, style);
  return {
    color: "transparent",
    // Just short of opaque: Android gives an opaque shadow the alpha of the
    // words it belongs to, and those are transparent.
    textShadowColor: ink.startsWith("#") ? withAlpha(ink, 0.94) : ink,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: Math.max(5, size * 0.26),
  };
}

/** What stands at each end of a blurred text, for its halo to fade over. */
export const BLUR_ENDS = "\u00A0\u00A0";

/**
 * Room around a blurred text, taken back outside it: a phone cuts a text's
 * shadow at the text's own edges, and `BLUR_ENDS` is what keeps them away.
 */
export function blurRoom(
  classes: string,
  style: StyleProp<TextStyle>,
): TextStyle {
  const { size } = drawnIn(classes, style);
  const face = StyleSheet.flatten(style)?.fontFamily;
  // Two spaces, as wide as the face makes them, tracking included.
  const aside = Math.round(size * (face === FIGURE_FACE ? 0.246 : 0.39));
  const above = Math.round(size * 0.14);
  return {
    marginHorizontal: -aside,
    paddingVertical: above,
    marginVertical: -above,
  };
}
