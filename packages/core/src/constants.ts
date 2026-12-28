import { calendarNames, monthLong, monthShort } from "./i18n/calendar-names";
import { INTL_LOCALES, type Locale } from "./i18n/locale";
import { translator } from "./i18n/t";

/**
 * The categories a new account starts with, named in both languages.
 *
 * A user is seeded in their own language and the rows are theirs from then
 * on: renaming one is an edit like any other. Both names are kept here for
 * the places that still match on a name — the re-seed below, which must not
 * add "Courses" beside an account's existing "Groceries", and the card
 * networks' merchant codes in `bank-mcc.ts`, which point at a default by its
 * English name. The investment ones keep "PEA", "CTO" and "Bitstack" in both
 * languages because `matchWalletId` reads the wallet from the name.
 */
export const DEFAULT_CATEGORIES = [
  {
    names: { fr: "Salaire", en: "Salary" },
    type: "income" as const,
    icon: "wallet",
  },
  // Money that comes back rather than in — an expense report repaid, a shop
  // refunding, a friend settling their half. Not income: the budget takes it
  // off spending (`computeMonthlyBudget`), so a meal paid for work and
  // repaid nets to nothing instead of counting twice.
  {
    names: { fr: "Remboursements", en: "Refunds" },
    type: "income" as const,
    icon: "wallet",
    countsTowardSummary: false,
  },
  {
    names: { fr: "Électricité", en: "Electricity" },
    type: "expense" as const,
    icon: "lightning",
  },
  {
    names: { fr: "Internet", en: "Internet" },
    type: "expense" as const,
    icon: "wifi",
  },
  {
    names: { fr: "Charges de copropriété", en: "Condo fees" },
    type: "expense" as const,
    icon: "buildings",
  },
  {
    names: { fr: "Remboursement de prêt", en: "Loan repayment" },
    type: "expense" as const,
    icon: "bank",
  },
  {
    names: { fr: "Frais bancaires", en: "Bank card fees" },
    type: "expense" as const,
    icon: "credit-card",
  },
  {
    names: { fr: "Assurance", en: "Insurance" },
    type: "expense" as const,
    icon: "shield",
  },
  {
    names: { fr: "Courses", en: "Groceries" },
    type: "expense" as const,
    icon: "shopping-cart",
  },
  {
    names: { fr: "Sport", en: "Sport" },
    type: "expense" as const,
    icon: "barbell",
  },
  {
    names: { fr: "Transports", en: "Transportation" },
    type: "expense" as const,
    icon: "car",
  },
  {
    names: { fr: "Abonnements", en: "Subscriptions" },
    type: "expense" as const,
    icon: "television",
  },
  {
    names: { fr: "Taxe foncière", en: "Taxe Foncière" },
    type: "expense" as const,
    icon: "house",
  },
  {
    names: { fr: "Autre", en: "Other" },
    type: "expense" as const,
    icon: "dots-three",
  },
  {
    names: { fr: "Livret d'épargne", en: "Savings account" },
    type: "savings" as const,
    icon: "piggy-bank",
  },
  {
    names: { fr: "Virement vers le courtier", en: "Broker transfer" },
    type: "investment" as const,
    icon: "bank",
    countsTowardSummary: true,
  },
  // How often a purchase is made is the recurring entry's business, so the
  // names no longer say "weekly" or "monthly"; the old ones are kept, so an
  // account seeded under them is renamed rather than seeded twice.
  {
    names: { fr: "DCA CTO", en: "CTO DCA" },
    formerly: ["Achat hebdomadaire CTO", "CTO weekly DCA"],
    type: "investment" as const,
    icon: "chart-line",
    countsTowardSummary: false,
  },
  {
    names: { fr: "DCA PEA", en: "PEA DCA" },
    formerly: ["Versement mensuel PEA", "PEA monthly DCA"],
    type: "investment" as const,
    icon: "trend-up",
    countsTowardSummary: false,
  },
  {
    names: { fr: "DCA Bitstack", en: "Bitstack DCA" },
    formerly: ["Achat hebdomadaire Bitstack", "Bitstack weekly DCA"],
    type: "investment" as const,
    icon: "currency-btc",
    countsTowardSummary: false,
  },
];

/** Every name a default category has gone by, current ones first. */
export function defaultCategoryNames(
  category: (typeof DEFAULT_CATEGORIES)[number],
): string[] {
  return [
    category.names.fr,
    category.names.en,
    ...(("formerly" in category ? category.formerly : undefined) ?? []),
  ];
}

/**
 * Names the card networks' codes can point at that are not defaults, in both
 * languages, so a user who made them in either is found.
 */
/**
 * Where a let property's rent is filed: made the first time a rent is
 * added, rather than given to every new account.
 */
export const RENT_CATEGORY_NAMES = { fr: "Loyers perçus", en: "Rent received" };

const SUGGESTED_CATEGORY_NAMES = [
  { fr: "Restaurants", en: "Restaurants" },
  { fr: "Bars", en: "Bars" },
  RENT_CATEGORY_NAMES,
];

/**
 * Every name a default category goes by, for a name in either language:
 * "Groceries" gives ["Groceries", "Courses"]. A name that is not a default
 * comes back on its own.
 */
export function categoryNameVariants(name: string): string[] {
  const lower = name.trim().toLowerCase();
  const names = [
    ...DEFAULT_CATEGORIES.map(defaultCategoryNames),
    ...SUGGESTED_CATEGORY_NAMES.map((pair) => [pair.fr, pair.en]),
  ].find((list) => list.some((known) => known.toLowerCase() === lower));
  return names ? [...new Set([name, ...names])] : [name];
}

/**
 * Cash counted as invested for savings rate / Sankey:
 * max(broker transfers, wallet deployments) — one path, no double count.
 */
export function investedForSavingsRate(
  brokerTransfers: number,
  deployments: number,
): number {
  return Math.max(brokerTransfers, deployments);
}

/**
 * Personal savings rate:
 * (savings + max(broker transfers, deployments)) / income × 100.
 * Returns null when income is not positive.
 */
export function savingsRatePercent(
  savings: number,
  brokerTransfers: number,
  deployments: number,
  income: number,
): number | null {
  if (income <= 0) {
    return null;
  }
  const invested = investedForSavingsRate(brokerTransfers, deployments);
  return Math.round(((savings + invested) / income) * 1000) / 10;
}

export function formatEuro(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * A percentage's digits, in the reader's language — without the sign.
 *
 * The sign and the space before it are not ours to place: English writes
 * "35.7%" closed up and French "35,7 %" with a non-breaking gap. Both live in
 * the `units.percent` message, so every caller formats the number here and
 * then puts it through that message rather than concatenating a "%".
 *
 * One decimal at most, matching `describeFact`: a savings rate of 11.4% is a
 * real distinction and 11.42% is noise.
 */
export function formatPercent(value: number, locale: Locale): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * A percentage, ready to show: 35.7 → "35.7%" / "35,7 %". `value` is already
 * in percent. The number goes through `formatPercent` and the sign through
 * the `units.percent` message, so nothing anywhere glues a bare "%" on.
 */
export function formatPercentLabel(value: number, locale: Locale): string {
  return translator(locale)("units.percent", {
    value: formatPercent(value, locale),
  });
}

/**
 * A percentage with its sign: "+7.4%" / "+7,4 %", "-2.1%", "0.0%".
 *
 * `fraction` is the ratio (0.074 for 7.4%). The plus is added here rather than
 * asked of Intl's `signDisplay`, because Hermes — the phone's JavaScript
 * engine — renders `signDisplay: "exceptZero"` by copying the sign onto the
 * suffix, which is how "+34.7+ a year" reached a French screen. Everything
 * else is Intl's own: the locale's decimal mark, its spacing before the
 * percent sign, and its minus. A value that rounds to zero carries no sign.
 */
export function formatSignedPercentOf(
  fraction: number,
  locale: Locale,
  fractionDigits = 1,
): string {
  const format = new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "percent",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  if (Math.round(Math.abs(fraction) * 10 ** (2 + fractionDigits)) === 0) {
    return format.format(0);
  }
  const text = format.format(fraction);
  return fraction > 0 ? `+${text}` : text;
}

/** The two display currencies a user can pick between. Amounts are never
 * converted between them — this only changes how a number is labeled. */
export type CurrencyCode = "EUR" | "USD";

export const DEFAULT_CURRENCY: CurrencyCode = "EUR";

/** Named by the catalogue: `common.currencies.EUR`. */
export const CURRENCIES: readonly CurrencyCode[] = ["EUR", "USD"];

/** The symbol alone, where a short amount is written without `formatCurrency`. */
export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  EUR: "€",
  USD: "$",
};

/** Same formatting convention as `formatEuro`, generalized to the user's
 * chosen display currency. This is a display preference only — it does not
 * convert amounts, it just relabels them. */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode = DEFAULT_CURRENCY,
  locale: Locale,
): string {
  // Whole amounts stay whole ("3 440 €"); anything with cents shows both
  // digits ("871,10 €", not "871,1 €"), the way a bank statement does.
  const whole = Math.round(Math.abs(amount) * 100) % 100 === 0;
  return new Intl.NumberFormat(INTL_LOCALES[locale], {
    style: "currency",
    currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** The app is EUR/France-centric; anchor "today" to this timezone so
 * server (often UTC) and client agree on the calendar date. */
export const APP_TIME_ZONE = "Europe/Paris";

let appDayFormat: Intl.DateTimeFormat | null = null;

/**
 * The app timezone's calendar date as YYYY-MM-DD (en-CA writes it so).
 * Built once: on the phone's engine a formatter with a time zone is slow to
 * make, and a list asks for the day of every row it draws.
 */
function appDay(): Intl.DateTimeFormat {
  appDayFormat ??= new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return appDayFormat;
}

function nowInAppTimeZone(): { year: number; month: number; day: number } {
  const iso = appDay().format(new Date());
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
}

/**
 * The calendar date an instant falls on in the app timezone, as YYYY-MM-DD.
 * A `created_at` stored in UTC at 23:30 on the 4th is the 5th in Paris, and
 * the 5th is the day the user did it.
 */
export function isoDateInAppTimeZone(instant: string | Date): string {
  return appDay().format(new Date(instant));
}

/** An ISO date moved by whole days, across month and year ends. */
export function shiftIsoDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day! + days));
  return date.toISOString().slice(0, 10);
}

/** Calendar date in the app timezone as YYYY-MM-DD. */
export function todayIsoLocal(): string {
  const { year, month, day } = nowInAppTimeZone();
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Day and month names come from `./i18n/calendar-names`, which still writes
 * them out rather than asking Intl — see the comment there for why, and note
 * that it applies more strongly now that there are two languages to disagree
 * about, not less.
 */

/** "Sep 2026" — a month named next to its full year. */
export function formatMonthShortYear(
  year: number,
  month: number,
  locale: Locale,
): string {
  return `${monthShort(month, locale)} ${year}`;
}

/** "Sep 26" — the same, squeezed for an axis tick or a phone header. */
export function formatMonthCompact(
  year: number,
  month: number,
  locale: Locale,
): string {
  return `${monthShort(month, locale)} ${String(year).slice(-2)}`;
}

/** "Tuesday 1 September" — the unhurried form, for a calendar heading. */
export function formatLongDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const weekday =
    calendarNames(locale).weekdayLong[
      new Date(year!, month! - 1, day).getDay()
    ];
  return `${weekday} ${day} ${monthLong(month!, locale)}`;
}

/**
 * "Today", "Yesterday", or whatever `fallback` makes of the date.
 *
 * Anchored to the app timezone rather than the runtime's, so a page rendered
 * at half past midnight in Paris does not come back from a UTC server calling
 * the same row "Yesterday" while the browser calls it "Today" — which is a
 * hydration mismatch, not a cosmetic difference.
 */
export function relativeDayLabel(
  isoDate: string,
  fallback: (isoDate: string, locale: Locale) => string,
  locale: Locale,
): string {
  const t = translator(locale);
  const today = todayIsoLocal();
  if (isoDate === today) {
    return t("calendar.today");
  }

  const [year, month, day] = today.split("-").map(Number);
  const previous = new Date(year!, month! - 1, day! - 1);
  const yesterday = `${previous.getFullYear()}-${String(
    previous.getMonth() + 1,
  ).padStart(2, "0")}-${String(previous.getDate()).padStart(2, "0")}`;

  return isoDate === yesterday
    ? t("calendar.yesterday")
    : fallback(isoDate, locale);
}

export function formatShortDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const weekday =
    calendarNames(locale).weekdayShort[
      new Date(year!, month! - 1, day).getDay()
    ];
  return `${weekday} ${day} ${monthShort(month!, locale)}`;
}

/**
 * "1 January 2025", « 1er janvier 2025 »: a date said in full, as a law
 * gives it.
 */
export function formatFullDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const dayLabel = locale === "fr" && day === 1 ? "1er" : String(day);
  return `${dayLabel} ${monthLong(month!, locale)} ${year}`;
}

/** Compact day + month for toggles (e.g. "12 Aug"). */
export function formatDayMonth(isoDate: string, locale: Locale): string {
  const [, month, day] = isoDate.split("-").map(Number);
  return `${day} ${monthShort(month!, locale)}`;
}

export function getMonthBounds(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

/** Current calendar month in the app timezone. */
export function getCurrentMonth(): { year: number; month: number } {
  const { year, month } = nowInAppTimeZone();
  return { year, month };
}

export function parseMonthParams(
  yearParam?: string,
  monthParam?: string,
): { year: number; month: number } {
  const now = nowInAppTimeZone();
  const year = yearParam ? Number(yearParam) : now.year;
  const month = monthParam ? Number(monthParam) : now.month;

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12
  ) {
    return { year: now.year, month: now.month };
  }

  return { year, month };
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function formatMonthLabel(
  year: number,
  month: number,
  locale: Locale,
): string {
  return `${monthLong(month, locale)} ${year}`;
}

/** French writes a month small; at the head of a line its first letter is not. */
export function capitalised(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type BudgetViewMode = "current" | "month_end";

export function parseBudgetViewMode(value?: string | null): BudgetViewMode {
  return value === "month_end" ? "month_end" : "current";
}

/** Label for Current / End of month toggles, including the cutoff date. */
export function budgetViewOptionLabel(
  mode: BudgetViewMode,
  year: number,
  month: number,
  locale: Locale,
): string {
  const t = translator(locale);
  if (mode === "month_end") {
    const { end } = getMonthBounds(year, month);
    return t("budgetView.monthEndOption", {
      date: formatDayMonth(end, locale),
    });
  }
  return t("budgetView.currentOption", {
    date: formatDayMonth(todayIsoLocal(), locale),
  });
}

export function budgetViewHint(view: BudgetViewMode, locale: Locale): string {
  const t = translator(locale);
  return view === "month_end"
    ? t("budgetView.monthEndHint")
    : t("budgetView.currentHint");
}

export function lastDayIsoOfMonth(year: number, month: number): string {
  const lastDay = new Date(year, month, 0).getDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
}

export function monthSearchParams(
  year: number,
  month: number,
  view?: BudgetViewMode,
): string {
  const params = new URLSearchParams();
  params.set("y", String(year));
  params.set("m", String(month));
  if (view === "month_end") {
    params.set("view", "month_end");
  }
  return `?${params.toString()}`;
}
