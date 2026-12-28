import { vars } from "nativewind";
import { Appearance } from "react-native";
import { DESIGN_PALETTES } from "@finance/core/design-palettes";
import { PHONE_NEUTRALS } from "@finance/core/phone-palettes";
import {
  DEFAULT_DESIGN,
  isLightDesign,
  type Design,
} from "@finance/core/designs";

import { COLORS } from "@/theme/tokens";

/**
 * The design the phone is drawn in (`packages/core/src/designs.ts`).
 *
 * On the phone a design is a set of colours and nothing else: one layout, one
 * figure face. The logo moves least of all — the orb keeps its own colours
 * (`components/Orb.tsx`) and the wordmark its own face (Orbit).
 *
 * Two kinds of call site read the palette, and each is reached its own way:
 *
 * - classes (`bg-card`, `text-primary`) read CSS variables, which
 *   `designVars` restates on the root view for everything under it;
 * - code (`useThemeColors()`, `COLORS.x`) reads the objects in
 *   `theme/tokens.ts`, which `applyDesign` rewrites in place.
 *
 * Both are read while rendering, and a change of design remounts the
 * navigator (`app/_layout.tsx`), so nothing on screen keeps the old values.
 */

/**
 * « Nuit » as `COLORS` is written, kept before any design rewrites it, then
 * every design's neutrals as the phone takes them, beside its pages
 * (`PHONE_NEUTRALS`).
 */
const NUIT = { ...COLORS };

function paletteOf(design: Design): Record<keyof typeof NUIT, string> {
  return {
    ...(design === "nuit" ? NUIT : DESIGN_PALETTES[design]),
    ...PHONE_NEUTRALS[design],
  };
}

let current: Design = DEFAULT_DESIGN;

/** The design on screen now. */
export function currentDesign(): Design {
  return current;
}

/**
 * Rewrite the palette for this design, and tell the system which keyboard
 * and dialogs to draw. Call before the tree that reads
 * them renders: at boot, and before the remount a change triggers.
 */
export function applyDesign(design: Design): void {
  current = design;
  // `COLORS` is declared `as const` for its readers; this is the one writer.
  Object.assign(COLORS as Record<keyof typeof NUIT, string>, paletteOf(design));
  Appearance.setColorScheme(isLightDesign(design) ? "light" : "dark");
}

/** "#f6f1e7" or "rgba(28,26,23,0.10)" as the "246 241 231" a class reads. */
function channels(value: string): string {
  const hex = /^#([0-9a-f]{6})$/i.exec(value);
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
  }
  const rgba = /^rgba?\(([^)]+)\)$/.exec(value.replace(/\s+/g, ""));
  return rgba ? rgba[1]!.split(",").slice(0, 3).join(" ") : value;
}

/** camelCase token to the kebab-case variable `global.css` declares. */
function variable(key: string): string {
  return `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

const VARS = new Map<Design, ReturnType<typeof vars>>();

/** The CSS variables of a design, for the root view's `style`. */
export function designVars(design: Design): ReturnType<typeof vars> {
  let style = VARS.get(design);
  if (!style) {
    style = vars(
      Object.fromEntries(
        Object.entries(paletteOf(design)).map(([key, value]) => [
          variable(key),
          channels(value),
        ]),
      ),
    );
    VARS.set(design, style);
  }
  return style;
}
