/**
 * What the wealth was worth, month by month: savings, property and
 * investments, as far back as anything dated says.
 *
 * Nobody kept these figures at the time. Each is rebuilt from today's
 * backwards, out of what the app does know:
 *
 * - a savings account holds today's balance less what was put in it since;
 * - an investment is the shares held then, at that month's close. The shares
 *   are today's less those bought since. With no price to read, its value
 *   follows what had been put in;
 * - a home goes from the price paid to today's estimate along its area's
 *   price index, less what the loans still owed, which is known to the day.
 *
 * Each part starts at its first dated fact and is null before it: not
 * nothing, but not known. The current account is left out: its past balances
 * are only known at each close.
 *
 * Pure. What it is given is `@finance/data/wealth-history`'s to read.
 */

import { shiftIsoDate } from "./constants";
import { instrumentKey, type InvestmentEvent } from "./investment-events";
import type { InvestmentPositionItem } from "./investment-positions";
import { cents, loanSchedule, outstandingOn } from "./loan-schedule";
import { quarterOf } from "./price-index";
import {
  loanTermsFromRow,
  type MarketContext,
  type PropertyPosition,
} from "./property";
import type { Property, PropertyLoan } from "./types/database";

/** The parts, in the order the page's cards stand. */
export const WEALTH_PARTS = ["savings", "property", "investments"] as const;
export type WealthPart = (typeof WEALTH_PARTS)[number];

export interface WealthPoint {
  /** The last day of a month, or today for the last point. */
  on: string;
  /** Null before the part's first dated fact. */
  savings: number | null;
  property: number | null;
  investments: number | null;
  /** The parts known then, added up. */
  total: number;
}

export interface PastSavings {
  balance: number;
  /** The earliest day the account is known to have existed. */
  since: string;
  /** What moved in or out of it, by the day it moved. */
  movements: readonly { on: string; amount: number }[];
}

export interface PastHolding {
  marketValue: number;
  invested: number;
  since: string | null;
  /** Monthly closes in euros by « YYYY-MM », or undefined with none to read. */
  closes: Record<string, number> | undefined;
  /** Buys, and sells as negative amounts and shares. */
  trades: readonly PastTrade[];
}

export interface PastTrade {
  on: string;
  amount: number;
  /** Null when only the cash is known: read off that month's close. */
  shares: number | null;
}

export interface PastHome {
  property: Property;
  loans: readonly PropertyLoan[];
  market: MarketContext | null;
  /** Where it stands today, which the line ends on. */
  position: PropertyPosition;
}

/** How far apart the ledger and the broker may date one same buy. */
const SAME_BUY_DAYS = 7;

/** Nothing is drawn further back than this, whatever a deed says. */
const MAX_MONTHS = 40 * 12;

function monthEnd(year: number, month: number): string {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${year}-${String(month).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
}

/** The end of every month from `from` on, then `today`. */
function daysToDraw(from: string, today: string): string[] {
  const days: string[] = [];
  let year = Number(from.slice(0, 4));
  let month = Number(from.slice(5, 7));
  while (days.length < MAX_MONTHS) {
    const end = monthEnd(year, month);
    if (end >= today) {
      break;
    }
    days.push(end);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return [...days, today];
}

function earliest(days: readonly (string | null | undefined)[]): string | null {
  return days.reduce<string | null>(
    (first, day) => (day && (first === null || day < first) ? day : first),
    null,
  );
}

/* ---------------------------------------------------------------- savings */

function savingsAt(account: PastSavings, day: string): number {
  const since = account.movements.reduce(
    (sum, movement) => (movement.on > day ? sum + movement.amount : sum),
    0,
  );
  return Math.max(0, account.balance - since);
}

/* ------------------------------------------------------------ investments */

/** A month's close, or the nearest there is: the last before it, or the first. */
function closeReader(
  closes: Record<string, number> | undefined,
): ((day: string) => number) | null {
  const months = Object.keys(closes ?? {}).sort();
  if (!closes || months.length === 0) {
    return null;
  }
  return (day) => {
    const month = day.slice(0, 7);
    if (closes[month] !== undefined) {
      return closes[month]!;
    }
    let nearest = months[0]!;
    for (const known of months) {
      if (known > month) {
        break;
      }
      nearest = known;
    }
    return closes[nearest]!;
  };
}

/** What a holding was worth on any past day. */
function holdingReader(
  holding: PastHolding,
  today: string,
): (day: string) => number {
  const past = holding.trades.filter((trade) => trade.on <= today);
  const close = closeReader(holding.closes);
  if (close && close(today) > 0) {
    // Today's shares as today's value says them, so the line ends on it
    // whatever valued the position: the market, or the person's own figure.
    const now = holding.marketValue / close(today);
    const trades = past.map((trade) => ({
      on: trade.on,
      shares: trade.shares ?? trade.amount / close(trade.on),
    }));
    return (day) => {
      const after = trades.reduce(
        (sum, trade) => (trade.on > day ? sum + trade.shares : sum),
        0,
      );
      return Math.max(0, now - after) * close(day);
    };
  }
  return (day) => {
    const after = past.reduce(
      (sum, trade) => (trade.on > day ? sum + trade.amount : sum),
      0,
    );
    return holding.invested > 0
      ? (holding.marketValue * Math.max(0, holding.invested - after)) /
          holding.invested
      : holding.marketValue;
  };
}

/** An investment as the ledger holds it, for what its buys were. */
export interface PastPurchase {
  occurred_on: string;
  amount: number;
  recurring_template_id: string | null;
  category_id: string | null;
}

/**
 * Each position with what is known of its buys and sells: the ledger's, and
 * the wallet's own events. A broker's export and the ledger both hold the
 * same buys, so between the export's first and last the export alone counts.
 */
export function pastHoldings({
  items,
  purchases,
  events,
  since,
  closes,
}: {
  items: readonly InvestmentPositionItem[];
  purchases: readonly PastPurchase[];
  events: readonly InvestmentEvent[];
  /** The day each position is first known, by its id. */
  since: ReadonlyMap<string, string>;
  /** Monthly closes in euros, by symbol. */
  closes: Record<string, Record<string, number>>;
}): PastHolding[] {
  const inCategory = new Map<string, number>();
  for (const item of items) {
    if (item.categoryId) {
      inCategory.set(
        item.categoryId,
        (inCategory.get(item.categoryId) ?? 0) + 1,
      );
    }
  }

  return items.map((item) => {
    const names = new Set(
      [
        { isin: item.isin, instrumentSymbol: null, instrumentName: null },
        {
          isin: null,
          instrumentSymbol: item.instrumentSymbol,
          instrumentName: null,
        },
        { isin: null, instrumentSymbol: null, instrumentName: item.name },
        {
          isin: null,
          instrumentSymbol: null,
          instrumentName: item.instrumentName,
        },
      ]
        .map(instrumentKey)
        .filter(Boolean),
    );
    const moves = events.filter(
      (event) =>
        event.wallet === item.walletId &&
        (event.kind === "buy" || event.kind === "sell") &&
        names.has(instrumentKey(event)),
    );
    const bought = moves
      .filter((event) => event.kind === "buy")
      .map((event) => event.occurredOn)
      .sort();
    const exported =
      bought.length > 0
        ? {
            from: shiftIsoDate(bought[0]!, -SAME_BUY_DAYS),
            to: shiftIsoDate(bought.at(-1)!, SAME_BUY_DAYS),
          }
        : null;

    const trades: PastTrade[] = moves.map((event) => {
      const sign = event.kind === "sell" ? -1 : 1;
      return {
        on: event.occurredOn,
        amount: sign * event.amount,
        shares: event.quantity === null ? null : sign * event.quantity,
      };
    });
    for (const purchase of purchases) {
      const mine =
        purchase.recurring_template_id !== null
          ? purchase.recurring_template_id === item.recurringTemplateId
          : item.categoryId !== null &&
            purchase.category_id === item.categoryId &&
            // Two lines fed from one category: nobody knows which it bought.
            inCategory.get(item.categoryId) === 1;
      const inExport =
        exported !== null &&
        purchase.occurred_on >= exported.from &&
        purchase.occurred_on <= exported.to;
      if (mine && !inExport) {
        trades.push({
          on: purchase.occurred_on,
          amount: Number(purchase.amount),
          shares: null,
        });
      }
    }

    return {
      marketValue: item.marketValue,
      invested: item.totalInvested,
      since: since.get(item.id) ?? null,
      closes: item.instrumentSymbol ? closes[item.instrumentSymbol] : undefined,
      trades,
    };
  });
}

/* --------------------------------------------------------------- property */

/** How far through its quarter a day is, 0 to 1. */
function throughQuarter(day: string): number {
  const month = Number(day.slice(5, 7)) - 1;
  return ((month % 3) + Number(day.slice(8, 10)) / 31) / 3;
}

function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

/** A home's net value, the user's part, on any day since it was bought. */
function homeReader(home: PastHome, today: string): (day: string) => number {
  const { property, market, position } = home;
  const share = Number(property.ownership_share);
  const paid = Number(property.purchase_price);
  const bought = property.purchased_on;

  const path = market?.purchasePath ?? [];
  const indexAt = (day: string): number => {
    if (path.length === 0) {
      return 1;
    }
    const quarter = quarterOf(day);
    let at = 0;
    while (at + 1 < path.length && path[at + 1]!.quarter <= quarter) {
      at += 1;
    }
    const { factor, quarter: read } = path[at]!;
    const next = path[at + 1]?.factor;
    return read === quarter && next !== undefined
      ? factor + (next - factor) * throughQuarter(day)
      : factor;
  };

  // The index says the shape; the two ends are facts of their own, the price
  // paid and today's estimate. What is between them is bent to meet both.
  const start = 1 / indexAt(bought);
  const end =
    paid > 0 ? position.estimate.value / (paid * indexAt(today)) : start;
  const span = Math.max(1, daysBetween(bought, today));

  const loans = home.loans.map((loan) => {
    const terms = loanTermsFromRow(loan);
    return {
      terms,
      schedule: loanSchedule(terms),
      part: Number(loan.borrower_share),
    };
  });

  return (day) => {
    const along = Math.min(1, Math.max(0, daysBetween(bought, day) / span));
    const value = paid * indexAt(day) * start * (end / start) ** along * share;
    const owed = loans.reduce(
      (sum, { terms, schedule, part }) =>
        sum + outstandingOn(terms, schedule, day) * part,
      0,
    );
    return value - owed;
  };
}

/* ------------------------------------------------------------------ whole */

/**
 * The history, oldest first and ending today on the figures the page shows,
 * or an empty list when there is less than two points to draw.
 */
export function wealthHistory({
  today,
  savings,
  homes,
  holdings,
}: {
  today: string;
  savings: readonly PastSavings[];
  homes: readonly PastHome[];
  holdings: readonly PastHolding[];
}): WealthPoint[] {
  const owned = homes.filter((home) => home.property.purchased_on <= today);
  const starts = {
    savings: earliest(
      savings.flatMap((account) => [
        account.since,
        ...account.movements.map((movement) => movement.on),
      ]),
    ),
    property: earliest(owned.map((home) => home.property.purchased_on)),
    investments: earliest(
      holdings.flatMap((holding) => [
        holding.since,
        ...holding.trades.map((trade) => trade.on),
      ]),
    ),
  };
  const from = earliest(Object.values(starts));
  if (from === null || from > today) {
    return [];
  }
  const days = daysToDraw(from, today);
  if (days.length < 2) {
    return [];
  }

  const readHolding = holdings.map((holding) => holdingReader(holding, today));
  const readHome = owned.map((home) => ({
    from: home.property.purchased_on,
    at: homeReader(home, today),
  }));
  const sum = (values: readonly number[]) =>
    values.reduce((total, value) => total + value, 0);

  return days.map((day) => {
    const last = day === today;
    const known = (part: WealthPart) => {
      const start = starts[part];
      return start !== null && start <= day;
    };
    const point = {
      savings:
        savings.length > 0 && (last || known("savings"))
          ? cents(
              sum(
                savings.map((account) =>
                  last ? account.balance : savingsAt(account, day),
                ),
              ),
            )
          : null,
      property: known("property")
        ? cents(
            last
              ? sum(owned.map((home) => home.position.netValue))
              : sum(
                  readHome
                    .filter((home) => home.from <= day)
                    .map((home) => home.at(day)),
                ),
          )
        : null,
      investments:
        holdings.length > 0 && (last || known("investments"))
          ? cents(
              sum(
                last
                  ? holdings.map((holding) => holding.marketValue)
                  : readHolding.map((at) => at(day)),
              ),
            )
          : null,
    };
    return {
      on: day,
      ...point,
      total: cents(
        (point.savings ?? 0) + (point.property ?? 0) + (point.investments ?? 0),
      ),
    };
  });
}
