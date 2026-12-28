import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { CategoryType } from "@finance/core/types/database";

import { COLORS } from "@/theme/tokens";

/**
 * What an amount is set in where it is the subject of a sheet, as on every
 * row (`amountClass`): what comes in is green, everything else is the text's
 * own colour. The web's twin is in `components/finance/add/parts.tsx`.
 */
export const KIND_INK: Record<CategoryType, string> = {
  expense: COLORS.foreground,
  income: COLORS.success,
  savings: COLORS.foreground,
  investment: COLORS.foreground,
};

/**
 * What a kind is drawn in when it is a shape and not words: a share of the
 * income, a run of months. The two ways of setting money aside have the
 * colours of their cards on Patrimoine, spending that of the page « Mois ».
 */
export const KIND_FILL: Record<CategoryType, string> = {
  expense: PHONE_PALETTE.month.ground,
  income: COLORS.success,
  savings: PHONE_PALETTE.savings.ground,
  investment: PHONE_PALETTE.investments.ground,
};

/** "#f87171" at an alpha, as the eight-digit hex React Native reads. */
export function withAlpha(hex: string, alpha: number): string {
  const byte = Math.round(Math.min(1, Math.max(0, alpha)) * 255);
  return `${hex.slice(0, 7)}${byte.toString(16).padStart(2, "0")}`;
}
