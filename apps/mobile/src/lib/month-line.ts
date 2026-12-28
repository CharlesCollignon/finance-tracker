import { formatDayMonth } from "@finance/core/constants";
import type { Locale } from "@finance/core/i18n/locale";
import type { Translate } from "@finance/core/i18n/t";
import type { MonthBalance, MonthBalancePoint } from "@finance/core/month-balance";

/**
 * What the month's figure is, in one line under it: the day under the
 * finger, or where the month ends. The same on Mois and on its detail.
 */
export function monthLine({
  balance,
  under,
  t,
  locale,
  format,
}: {
  balance: MonthBalance;
  /** The day under the finger, if there is one. */
  under: MonthBalancePoint | null;
  t: Translate;
  locale: Locale;
  format: (value: number) => string;
}): string {
  if (under) {
    return t(under.planned ? "mix.plannedOn" : "mix.heldOn", {
      date: formatDayMonth(under.date, locale),
    });
  }
  const lastDay = balance.points.at(-1)?.date;
  if (!lastDay) {
    return "";
  }
  const date = formatDayMonth(lastDay, locale);
  if (balance.basis === "net") {
    return t(balance.period === "current" ? "mix.netSoFar" : "mix.netEnd");
  }
  switch (balance.period) {
    case "current":
      return t("mix.expected", { date, amount: format(balance.end) });
    case "past":
      return t("mix.heldOn", { date });
    case "future":
      return t("mix.expectedEnd", { date });
  }
}
