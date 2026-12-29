import { z } from "zod";

import {
  capitalised,
  formatCurrency,
  formatDayMonth,
  type CurrencyCode,
} from "./constants";
import { monthLong } from "./i18n/calendar-names";
import type { Locale } from "./i18n/locale";
import { translator } from "./i18n/t";

/**
 * The Android home-screen widgets: « Il vous reste », Mois and Patrimoine,
 * worded and figured as the app says them.
 *
 * The phone keeps the figures it last read; the widgets are drawn from there,
 * with no screen of the app open. Three rules decide what shows, and they are
 * here so they are tested rather than remembered:
 *
 * - A figure shows only on the day it was read. Yesterday's has one day too
 *   many and yesterday's charges still in it, and it would say so in the
 *   confident voice of today's.
 * - Never with the privacy blur on: a home screen is seen by whoever holds
 *   the phone. What is drawn then is a stand-in, the same for everyone, so
 *   not even the size of an amount can be guessed from its blur.
 * - Never nothing: with no figure to show, a widget says what to do about it.
 */

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** What the first two widgets are drawn from: the month in progress. */
const monthRead = z.object({
  /** The day it was read. */
  readOn: isoDay,
  /** « Il vous reste »; null when the account's balance is not known. */
  left: z
    .object({
      amount: z.number(),
      payDay: isoDay.nullable(),
      perDay: z.number().nullable(),
      card: z.object({ amount: z.number(), debitOn: isoDay }).nullish(),
    })
    .nullable(),
  month: z.object({
    /** `net` counts the month from zero: no balance is known. */
    basis: z.enum(["balance", "net"]),
    /** Today's figure, the one Mois shows. */
    today: z.number(),
    /** Where the month ends, and its last day. */
    end: z.number(),
    lastDay: isoDay,
    /** One a day; `known` is the last that has happened. */
    points: z.array(z.number()),
    known: z.number().int(),
  }),
});
export type WidgetMonthRead = z.infer<typeof monthRead>;

/** What the third is drawn from: everything owned, less what is owed. */
const wealthRead = z.object({
  readOn: isoDay,
  net: z.number(),
  /** Null for what there is none of, or, for the account, not known. */
  account: z.number().nullable(),
  savings: z.number().nullable(),
  property: z.number().nullable(),
  investments: z.number().nullable(),
});
export type WidgetWealthRead = z.infer<typeof wealthRead>;

/**
 * What the phone stored, read back; null for anything that is not one —
 * nothing stored, an older shape, a damaged value.
 */
function parse<T>(schema: z.ZodType<T>, raw: string | null): T | null {
  if (raw === null) {
    return null;
  }
  try {
    return schema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

export function parseWidgetMonth(raw: string | null): WidgetMonthRead | null {
  return parse(monthRead, raw);
}

export function parseWidgetWealth(raw: string | null): WidgetWealthRead | null {
  return parse(wealthRead, raw);
}

/** How a widget is to be drawn, whatever it shows. */
export interface WidgetSetting {
  today: string;
  /** The privacy blur. */
  hidden: boolean;
  /** The figure is being read now: nothing to open the app for. */
  reading: boolean;
  locale: Locale;
  currency: CurrencyCode;
}

/** No figure: what the widget is, and a line in its place. */
interface WidgetNote {
  kind: "note";
  title: string;
  note: string;
  /** The whole of it, for a screen reader. */
  spoken: string;
}

/** With `hidden`, every amount is a stand-in, to be drawn blurred. */
interface WidgetFigure {
  kind: "figure";
  hidden: boolean;
  title: string;
  amount: string;
  spoken: string;
}

/** The « + »'s spoken name, on the widgets that have one. */
interface WithAdd {
  add: string;
}

export type LeftFace = WithAdd &
  (
    | WidgetNote
    | (WidgetFigure & {
        until: string;
        /**
         * Beside the « + »: « 28 € » over « par jour », or the words alone
         * when amounts are hidden. Null when nothing is left to spread.
         */
        aside: { amount: string | null; words: string } | null;
        /** « dont 612 € de carte, débités le 30 », for a deferred card. */
        card: string | null;
      })
  );

export type MonthFace = WithAdd &
  (
    | WidgetNote
    | (WidgetFigure & { line: string; points: number[]; known: number })
  );

export type WealthPartId = "savings" | "property" | "investments";

/** With no figure to show, the parts are their names alone. */
export type WealthFace = {
  parts: { id: WealthPartId; name: string; amount: string | null }[];
} & (WidgetNote | (WidgetFigure & { line: string }));

/** The words and the amounts, for one setting. */
function speaker({ hidden, reading, locale, currency }: WidgetSetting) {
  const t = translator(locale);
  const euros = (value: number) =>
    formatCurrency(Math.round(value), currency, locale);
  return {
    t,
    euros,
    /** An amount on its own: the stand-in under the blur. */
    figure: (value: number) => euros(hidden ? 8888 : value),
    note: (title: string, text: string): WidgetNote => {
      const note = reading ? t("widget.reading") : text;
      return { kind: "note", title, note, spoken: `${title}. ${note}` };
    },
  };
}

/** « Il vous reste », to the next pay day. */
export function leftFace(
  read: WidgetMonthRead | null,
  setting: WidgetSetting,
): LeftFace {
  const { t, euros, figure, note } = speaker(setting);
  const { hidden, locale } = setting;
  const add = t("widget.add");
  if (read === null || read.readOn !== setting.today) {
    return { add, ...note(t("leftToSpend.title"), t("widget.openForLeft")) };
  }
  const { left } = read;
  if (left === null) {
    return { add, ...note(t("leftToSpend.title"), t("widget.noBalance")) };
  }
  const short = left.amount < 0 && !hidden;
  // The title carries the sign, so the amount never does.
  const title = t(short ? "leftToSpend.missing" : "leftToSpend.title");
  const until = left.payDay
    ? t(short ? "leftToSpend.byPayDay" : "leftToSpend.untilPayDay", {
        date: formatDayMonth(left.payDay, locale),
      })
    : t(short ? "leftToSpend.byMonthEnd" : "leftToSpend.untilMonthEnd");
  const amount = figure(Math.abs(left.amount));
  const perDay = hidden || left.perDay === null ? null : euros(left.perDay);
  const card =
    hidden || !left.card
      ? null
      : t("leftToSpend.card", {
          amount: euros(left.card.amount),
          date: formatDayMonth(left.card.debitOn, locale),
        });
  return {
    kind: "figure",
    add,
    hidden,
    title,
    amount,
    until,
    aside: hidden
      ? { amount: null, words: t("widget.hidden") }
      : perDay === null
        ? null
        : { amount: perDay, words: t("widget.perDay") },
    card,
    spoken: hidden
      ? `${title}. ${t("widget.hidden")}`
      : [
          `${title} ${amount} ${until}`,
          perDay === null ? null : t("leftToSpend.perDay", { amount: perDay }),
          card,
        ]
          .filter((part) => part !== null)
          .join(", "),
  };
}

/** Mois: what the account holds, where the month ends, and its curve. */
export function monthFace(
  read: WidgetMonthRead | null,
  setting: WidgetSetting,
): MonthFace {
  const { t, euros, figure, note } = speaker(setting);
  const { hidden, locale, today } = setting;
  const title = capitalised(monthLong(Number(today.slice(5, 7)), locale));
  const add = t("widget.add");
  if (read === null || read.readOn !== today) {
    return { add, ...note(title, t("widget.openForMonth")) };
  }
  const { month } = read;
  const amount = figure(month.today);
  const line = hidden
    ? t("widget.hidden")
    : month.basis === "net"
      ? t("mix.netSoFar")
      : t("mix.expected", {
          date: formatDayMonth(month.lastDay, locale),
          amount: euros(month.end),
        });
  return {
    kind: "figure",
    add,
    hidden,
    title,
    amount,
    line,
    // Without a figure beside it the line says nothing anyone could read, so
    // it stays under the blur, as it does in the app.
    points: month.points,
    known: month.known,
    spoken: hidden ? `${title}. ${line}` : `${title}, ${amount}. ${line}`,
  };
}

const PARTS: readonly WealthPartId[] = ["savings", "property", "investments"];

/** Patrimoine: the whole, and each part there is. */
export function wealthFace(
  read: WidgetWealthRead | null,
  setting: WidgetSetting,
): WealthFace {
  const { t, euros, figure, note } = speaker(setting);
  const { hidden } = setting;
  const title = t("mix.wealth");
  const held = PARTS.flatMap((id) => {
    const value = read?.[id] ?? null;
    return value === null ? [] : [{ id, name: t(`mix.${id}`), value }];
  });
  const named = (held.length > 0 ? held.map(({ id }) => id) : PARTS).map(
    (id) => ({ id, name: t(`mix.${id}`), amount: null }),
  );
  if (read === null || read.readOn !== setting.today) {
    return { ...note(title, t("widget.openForWealth")), parts: named };
  }
  if (held.length === 0 && read.account === null) {
    return { ...note(title, t("widget.noWealth")), parts: named };
  }
  const parts = held.map(({ id, name, value }) => ({
    id,
    name,
    amount: figure(value),
  }));
  const amount = figure(read.net);
  // What is in the whole and in no part.
  const line = hidden
    ? t("widget.hidden")
    : read.account === null
      ? t("widget.withoutAccount")
      : t("mix.withAccount", { amount: euros(read.account) });
  return {
    kind: "figure",
    hidden,
    title,
    amount,
    line,
    parts,
    spoken: hidden
      ? `${title}. ${line}`
      : [
          `${title}, ${amount}`,
          line,
          ...parts.map((part) => `${part.name} ${part.amount}`),
        ].join(". "),
  };
}
