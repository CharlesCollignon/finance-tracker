import { type Locale } from "./i18n/locale";
import { translator } from "./i18n/t";
import type { CategoryType } from "./types/database";

/**
 * What each of the four category types is called.
 *
 * A function of the locale rather than the constant record it used to be. The
 * database stores the lowercase enum values (`income`, `expense`, `savings`,
 * `investment`), so only the display strings move with the language and no
 * migration is involved.
 */
export function categoryTypeLabels(
  locale: Locale,
): Record<CategoryType, string> {
  const t = translator(locale);
  return {
    income: t("categoryType.income"),
    expense: t("categoryType.expense"),
    savings: t("categoryType.savings"),
    investment: t("categoryType.investment"),
  };
}

/**
 * Where a month's income goes, drawn: the allocation bars and the Sankey.
 * The three flows out have tokens of their own (`--flow-*`), because the app
 * draws them in the colours of its pages and the site in its own.
 */
export const ALLOCATION_COLORS = {
  income: "var(--success)",
  expenses: "var(--flow-expense)",
  savings: "var(--flow-savings)",
  investments: "var(--flow-investment)",
  remaining: "var(--flow-left)",
} as const;

/**
 * What an amount is set in. Money coming in is green; everything going out,
 * whatever kind it is, is the text's own colour: the sign before it says the
 * direction, and the row or the column it is in says the kind.
 */
export function amountClass(type: CategoryType): string {
  return type === "income" ? "text-success" : "text-foreground";
}
