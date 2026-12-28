import type { CategoryType } from "@finance/core/types/database";

/**
 * What an amount is set in. Money coming in is green; everything going out,
 * whatever kind it is, is the text's own colour: the sign before it says the
 * direction, and the row or the column it is in says the kind.
 */
export function amountClass(type: CategoryType): string {
  return type === "income" ? "text-success" : "text-foreground";
}
