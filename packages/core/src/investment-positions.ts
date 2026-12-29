import type {
  Category,
  RecurringTemplateWithCategory,
  TransactionWithCategory,
} from "./types/database";
import {
  INVESTMENT_WALLET_IDS,
  resolveWalletId,
  type InvestmentWalletId,
} from "./investments";
import { formatMonthCompact, todayIsoLocal } from "./constants";
import type { PositionForMix } from "./history/mix";
import { BITCOIN_INSTRUMENT, isCryptoWallet } from "./crypto-holdings";
import type { Locale } from "./i18n/locale";

export type { InvestmentWalletId };

export interface InvestmentPositionRow {
  id: string;
  wallet: InvestmentWalletId;
  recurring_template_id: string | null;
  name: string;
  category_id: string | null;
  initial_balance: number;
  current_value: number | null;
  share_count: number | null;
  instrument_symbol: string | null;
  instrument_name: string | null;
  /** Annual ongoing charge as a fraction: 0.002 = 0.20%. */
  ongoing_charge: number | null;
  /**
   * ISO 6166 identifier, when known.
   *
   * Optional on the row rather than required, because the mobile app's own
   * queries select a narrower column list and a required field here would
   * break them at a distance.
   */
  isin?: string | null;
  /** Whether `current_value` should outrank a live quote. See `034`. */
  value_pinned?: boolean | null;
  /**
   * The day the three typed figures — « Total versé », the shares, the
   * value — were true (`083`). Purchases made after it add to them. Null
   * before the migration has run: nothing is added, as before.
   */
  balance_as_of?: string | null;
}

export interface PositionChartPoint {
  /** YYYY-MM when known; used for range filtering. */
  monthKey: string | null;
  label: string;
  invested: number;
  market: number | null;
}

export type PositionChartRange = "1M" | "3M" | "6M" | "1Y" | "All";

const RANGE_MONTHS: Record<Exclude<PositionChartRange, "All">, number> = {
  "1M": 1,
  "3M": 3,
  "6M": 6,
  "1Y": 12,
};

/** Keep the trailing window of monthly chart points for a range preset. */
export function sliceChartPointsByRange(
  points: PositionChartPoint[],
  range: PositionChartRange,
): PositionChartPoint[] {
  if (range === "All" || points.length === 0) {
    return points;
  }

  const months = RANGE_MONTHS[range];
  const keyed = points.filter((point) => point.monthKey !== null);

  if (keyed.length === 0) {
    return points.slice(-months);
  }

  const endKey = keyed[keyed.length - 1]!.monthKey!;
  const [endYear, endMonth] = endKey.split("-").map(Number);
  const startDate = new Date(endYear!, endMonth! - months, 1);
  const startKey = `${startDate.getFullYear()}-${String(
    startDate.getMonth() + 1,
  ).padStart(2, "0")}`;

  return points.filter(
    (point) => point.monthKey === null || point.monthKey >= startKey,
  );
}

/**
 * Which of the four answers `marketValue` is.
 *
 * In precedence order: a figure the user pinned, the market, a figure they
 * typed that no quote could replace, and — when none of those is available —
 * what the holding cost, which is the only honest remaining answer.
 */
export type ValuationSource = "pinned" | "live" | "manual" | "cost-basis";

export interface InvestmentPositionItem {
  id: string;
  walletId: InvestmentWalletId;
  recurringTemplateId: string | null;
  name: string;
  icon: string | null;
  categoryId: string | null;
  initialBalance: number;
  currentValue: number | null;
  shareCount: number | null;
  instrumentSymbol: string | null;
  instrumentName: string | null;
  /** Annual ongoing charge as a fraction: 0.002 = 0.20%. */
  ongoingCharge: number | null;
  /** What the look-through joins a reading to. Null until known. */
  isin: string | null;
  /** Whether the stored figure is preferred over the market. */
  valuePinned: boolean;
  /**
   * Where `marketValue` came from.
   *
   * Carried so a surface can say which it is rather than leaving a reader to
   * work out whether a number is a live valuation, a figure they typed months
   * ago, or just what the holding cost.
   */
  valuationSource: ValuationSource;
  totalInvested: number;
  marketValue: number;
  gainLoss: number;
  hasManualValue: boolean;
  hasMarketQuote: boolean;
  needsShareCount: boolean;
  chartPoints: PositionChartPoint[];
}

export interface InvestmentColumnSummary {
  walletId: InvestmentWalletId;
  items: InvestmentPositionItem[];
  totalInvested: number;
  totalMarketValue: number;
  totalGainLoss: number;
  hasMarketSnapshot: boolean;
  chartPoints: PositionChartPoint[];
}

export interface InvestmentPortfolioSummary {
  columns: InvestmentColumnSummary[];
  totalInvested: number;
  totalMarketValue: number;
  totalGainLoss: number;
  hasMarketSnapshot: boolean;
}

/** What says which position a purchase was made for. */
export type PurchaseLinks = Pick<
  TransactionWithCategory,
  "recurring_template_id" | "category_id"
> & {
  /** Set once no DCA says it any more (`090`). Absent before it has run. */
  investment_position_id?: string | null;
};

/** The same, on the position's side. */
export interface PositionLinks {
  id: string;
  recurringTemplateId: string | null;
  categoryId: string | null;
}

/**
 * Whether something names this position as the purchase's: the mark a
 * position keeps on its purchases when its DCA goes, else the DCA itself.
 * The mark first, since a DCA that changed fund still wrote what it bought
 * before.
 */
function isLinkedPurchase(
  purchase: PurchaseLinks,
  position: PositionLinks,
): boolean {
  if (purchase.investment_position_id) {
    return purchase.investment_position_id === position.id;
  }
  return (
    purchase.recurring_template_id !== null &&
    purchase.recurring_template_id === position.recurringTemplateId
  );
}

/**
 * Whether a purchase is a position's: linked to it, or — for one nothing
 * names, a Bitstack debit the bank brought — in the category only this
 * position draws on. Between two positions of one category nothing is
 * guessed.
 */
export function isPurchaseOf(
  purchase: PurchaseLinks,
  position: PositionLinks,
  aloneInCategory: boolean,
): boolean {
  if (
    purchase.investment_position_id ||
    purchase.recurring_template_id !== null
  ) {
    return isLinkedPurchase(purchase, position);
  }
  return (
    aloneInCategory &&
    position.categoryId !== null &&
    purchase.category_id === position.categoryId
  );
}

/** A stored row's links, its category read from its DCA when it has none. */
function linksOf(
  row: InvestmentPositionRow,
  template: RecurringTemplateWithCategory | undefined,
): PositionLinks {
  return {
    id: row.id,
    recurringTemplateId: row.recurring_template_id,
    categoryId: row.category_id ?? template?.category_id ?? null,
  };
}

function resolveSharesHeld(
  row: InvestmentPositionRow,
  template: RecurringTemplateWithCategory | undefined,
  transactions: TransactionWithCategory[],
  asOfDate: string,
): number | null {
  if (row.share_count !== null && row.share_count > 0) {
    return row.share_count;
  }

  if (isCryptoWallet(row.wallet)) {
    return null;
  }

  if (
    !template ||
    template.pricing_type !== "shares" ||
    !template.share_count ||
    !row.recurring_template_id
  ) {
    return null;
  }

  // This DCA's own buys only: a position it took over may hold others, of
  // another size, and what it bought before it changed fund is elsewhere.
  const links = linksOf(row, template);
  const buyCount = transactions.filter(
    (tx) =>
      tx.recurring_template_id === row.recurring_template_id &&
      isLinkedPurchase(tx, links) &&
      tx.occurred_on <= asOfDate,
  ).length;

  if (buyCount <= 0) {
    return null;
  }

  return buyCount * template.share_count;
}

/**
 * A purchase made after a position's figures were typed, as it adds to
 * them: its cost, and its shares when they are known.
 */
interface LaterPurchase {
  amount: number;
  /** Null when no price says how many shares it bought. */
  shares: number | null;
}

/**
 * The purchases a position has had since its figures were typed
 * (`balance_as_of`), up to the day it is read.
 *
 * Which purchases are the position's is `isPurchaseOf`'s to say. Its shares
 * are the DCA's own count when the DCA buys shares, else its cost over that
 * month's close, else unknown: then it adds at cost. One bought before this
 * DCA took the position over is never counted by this DCA's shares.
 */
function purchasesAfterBalance(
  row: InvestmentPositionRow,
  template: RecurringTemplateWithCategory | undefined,
  soleCategories: ReadonlySet<string>,
  transactions: TransactionWithCategory[],
  history: Record<string, number> | undefined,
  asOfDate: string,
): LaterPurchase[] {
  const since = row.balance_as_of;
  if (!since) {
    return [];
  }
  const sharesEach =
    template?.pricing_type === "shares" && template.share_count
      ? Number(template.share_count)
      : null;
  const links = linksOf(row, template);
  const alone =
    links.categoryId !== null && soleCategories.has(links.categoryId);
  return transactions
    .filter(
      (tx) =>
        tx.occurred_on > since &&
        tx.occurred_on <= asOfDate &&
        Number(tx.amount) > 0 &&
        isPurchaseOf(tx, links, alone),
    )
    .map((tx) => {
      const amount = Number(tx.amount);
      const fromAnotherDca =
        tx.recurring_template_id === null && Boolean(tx.investment_position_id);
      if (sharesEach !== null && !fromAnotherDca) {
        return { amount, shares: sharesEach };
      }
      const close = lastCloseOnOrBefore(
        history,
        monthKeyFromIso(tx.occurred_on),
      );
      return { amount, shares: close ? amount / close : null };
    });
}

function monthKeyFromIso(isoDate: string): string {
  return isoDate.slice(0, 7);
}

function formatMonthLabelShort(monthKey: string, locale: Locale): string {
  const [yearText, monthText] = monthKey.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  return formatMonthCompact(year, month, locale);
}

function listMonthKeys(startMonth: string, endMonth: string): string[] {
  const [startYear, startMonthNum] = startMonth.split("-").map(Number);
  const [endYear, endMonthNum] = endMonth.split("-").map(Number);
  const keys: string[] = [];
  let year = startYear;
  let month = startMonthNum;

  while (year < endYear || (year === endYear && month <= endMonthNum)) {
    keys.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return keys;
}

function monthsAgoKey(asOfDate: string, monthsBack: number): string {
  const [year, month] = asOfDate.slice(0, 7).split("-").map(Number);
  const date = new Date(year, month - 1 - monthsBack, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function lastCloseOnOrBefore(
  history: Record<string, number> | undefined,
  monthKey: string,
): number | null {
  if (!history) {
    return null;
  }

  if (history[monthKey] !== undefined) {
    return history[monthKey]!;
  }

  const keys = Object.keys(history).sort();
  let selected: number | null = null;
  for (const key of keys) {
    if (key > monthKey) {
      break;
    }
    selected = history[key] ?? null;
  }
  return selected;
}

function buildPositionChartPoints(
  position: InvestmentPositionRow,
  transactions: TransactionWithCategory[],
  template: RecurringTemplateWithCategory | undefined,
  totalInvested: number,
  marketValue: number,
  instrumentSymbol: string | null,
  historicalQuotes: Record<string, Record<string, number>>,
  asOfDate: string,
  locale: Locale,
): PositionChartPoint[] {
  const links = linksOf(position, template);
  const linked = transactions.filter((tx) => isLinkedPurchase(tx, links));

  const endMonth = monthKeyFromIso(asOfDate);
  const earliestTx = linked[0]?.occurred_on;
  const startMonth = earliestTx
    ? monthKeyFromIso(earliestTx)
    : monthsAgoKey(asOfDate, 11);
  const monthKeys = listMonthKeys(startMonth, endMonth);

  if (monthKeys.length === 0) {
    return [
      {
        monthKey: endMonth,
        label: "Now",
        invested: position.initial_balance,
        market: marketValue,
      },
    ];
  }

  const history = instrumentSymbol
    ? historicalQuotes[instrumentSymbol]
    : undefined;
  const shareSize =
    template?.pricing_type === "shares" && template.share_count
      ? template.share_count
      : null;

  let cumulativeInvested = 0;
  let txIndex = 0;
  let buyCount = 0;
  const points: PositionChartPoint[] = [];

  for (const monthKey of monthKeys) {
    while (
      txIndex < linked.length &&
      monthKeyFromIso(linked[txIndex]!.occurred_on) <= monthKey
    ) {
      cumulativeInvested += Number(linked[txIndex]!.amount);
      buyCount += 1;
      txIndex += 1;
    }

    const invested =
      linked.length > 0
        ? Math.round(cumulativeInvested * 100) / 100
        : position.initial_balance;

    const isLast = monthKey === endMonth;
    let market: number | null = null;

    if (isLast) {
      market = marketValue;
    } else if (position.share_count !== null && position.share_count > 0) {
      const close = lastCloseOnOrBefore(history, monthKey);
      if (close !== null) {
        market = Math.round(position.share_count * close * 100) / 100;
      }
    } else if (shareSize !== null && buyCount > 0) {
      const close = lastCloseOnOrBefore(history, monthKey);
      if (close !== null) {
        market = Math.round(buyCount * shareSize * close * 100) / 100;
      }
    }

    points.push({
      monthKey,
      label: formatMonthLabelShort(monthKey, locale),
      invested,
      market,
    });
  }

  // The last point is the position's own total, whichever way the
  // contributions summed: the card's figure and its chart's end agree.
  if (points.length > 0 && linked.length > 0) {
    points[points.length - 1]!.invested = totalInvested;
  }

  return points;
}

function buildColumnChartPoints(
  items: InvestmentPositionItem[],
): PositionChartPoint[] {
  if (items.length === 0) {
    return [];
  }

  const keyOrder: string[] = [];
  const labelByKey = new Map<string, string>();
  const investedByKey = new Map<string, number>();
  const marketByKey = new Map<string, number>();
  const marketCountByKey = new Map<string, number>();

  for (const item of items) {
    for (const point of item.chartPoints) {
      const key = point.monthKey ?? point.label;

      if (!investedByKey.has(key)) {
        keyOrder.push(key);
        labelByKey.set(key, point.label);
      }

      investedByKey.set(key, (investedByKey.get(key) ?? 0) + point.invested);

      if (point.market !== null) {
        marketByKey.set(key, (marketByKey.get(key) ?? 0) + point.market);
        marketCountByKey.set(key, (marketCountByKey.get(key) ?? 0) + 1);
      }
    }
  }

  return keyOrder.map((key) => ({
    monthKey: key.includes("-") && key.length === 7 ? key : null,
    label: labelByKey.get(key) ?? key,
    invested: investedByKey.get(key) ?? 0,
    market:
      (marketCountByKey.get(key) ?? 0) > 0 ? (marketByKey.get(key) ?? 0) : null,
  }));
}

/** What a position holds: its own instrument, else its DCA's. */
function instrumentOf(
  row: InvestmentPositionRow,
  template: RecurringTemplateWithCategory | undefined,
): { symbol: string | null; name: string | null } {
  const fallback = isCryptoWallet(row.wallet) ? BITCOIN_INSTRUMENT : null;
  return {
    symbol:
      row.instrument_symbol ??
      template?.instrument_symbol ??
      fallback?.symbol ??
      null,
    name:
      row.instrument_name ??
      template?.instrument_name ??
      fallback?.name ??
      null,
  };
}

/** A position's typed figures, with what was bought since they were typed. */
interface CarriedFigures {
  totalInvested: number;
  shareCount: number | null;
  /** The typed value, or null when there is none to speak of. */
  typedValue: number | null;
  /** What was bought at a price nobody knows, worth what it cost. */
  laterAtCost: number;
}

/**
 * What was bought since the figures were typed adds to them (`083`): to
 * « Total versé » always, to the shares when the shares were typed — a count
 * derived from the buys already has them — and to a typed value.
 */
function carriedFigures(
  row: InvestmentPositionRow,
  template: RecurringTemplateWithCategory | undefined,
  soleCategories: ReadonlySet<string>,
  transactions: TransactionWithCategory[],
  history: Record<string, number> | undefined,
  asOfDate: string,
): CarriedFigures {
  const later = purchasesAfterBalance(
    row,
    template,
    soleCategories,
    transactions,
    history,
    asOfDate,
  );
  const laterCost = later.reduce((sum, purchase) => sum + purchase.amount, 0);
  const typedShares = row.share_count !== null && row.share_count > 0;
  const laterShares = typedShares
    ? later.reduce((sum, purchase) => sum + (purchase.shares ?? 0), 0)
    : 0;
  // Bought at a price nobody knows: worth what it cost until it is typed.
  const laterAtCost = typedShares
    ? later.reduce(
        (sum, purchase) =>
          sum + (purchase.shares === null ? purchase.amount : 0),
        0,
      )
    : 0;
  const resolvedShares = resolveSharesHeld(
    row,
    template,
    transactions,
    asOfDate,
  );
  /*
   * A stored zero is not a valuation.
   *
   * The web form now maps 0 to null before it is saved, but this is the guard
   * that matters: the phone writes `current_value` straight through, and rows
   * saved before that fix still hold zeros. Treating a zero as "no override"
   * here means neither client can make a holding worth nothing by typing the
   * most natural thing into a field labelled "usually leave empty".
   *
   * A holding genuinely worth zero is a holding to delete, so nothing
   * legitimate is being refused.
   */
  const hasManualValue =
    row.current_value !== null &&
    row.current_value !== undefined &&
    Number(row.current_value) > 0;
  return {
    totalInvested: Math.round((row.initial_balance + laterCost) * 100) / 100,
    shareCount:
      resolvedShares !== null && laterShares > 0
        ? Math.round((resolvedShares + laterShares) * 1e6) / 1e6
        : resolvedShares,
    typedValue: hasManualValue
      ? Math.round((Number(row.current_value) + laterCost) * 100) / 100
      : null,
    laterAtCost,
  };
}

/** The categories exactly one position draws on. */
function categoriesOfOnePosition(
  rows: readonly InvestmentPositionRow[],
  recurringById: ReadonlyMap<string, RecurringTemplateWithCategory>,
): Set<string> {
  const positions = new Map<string, number>();
  for (const row of rows) {
    const categoryId =
      row.category_id ??
      (row.recurring_template_id
        ? recurringById.get(row.recurring_template_id)?.category_id
        : undefined);
    if (categoryId) {
      positions.set(categoryId, (positions.get(categoryId) ?? 0) + 1);
    }
  }
  return new Set(
    [...positions]
      .filter(([, count]) => count === 1)
      .map(([categoryId]) => categoryId),
  );
}

/** What a position is once its DCA no longer feeds it, as it is stored. */
export interface StandingFigures {
  initialBalance: number;
  shareCount: number | null;
  currentValue: number | null;
}

/**
 * A position about to stand on its own, its DCA deleted or gone to another
 * fund. What it shows is partly worked out from that DCA — the purchases
 * since its figures were typed, the shares of a count nobody typed, the fund
 * it buys — so all of it is written down while the DCA can still say it.
 *
 * `figures` null is a position holding nothing: no money, no shares, no
 * value and not one purchase, a DCA set up by mistake. `unpriced` is one
 * whose later purchases have no price to say their shares: written down as
 * it stands, it would show a loss that never happened.
 */
export interface StandingPosition {
  figures: StandingFigures | null;
  categoryId: string | null;
  instrumentSymbol: string | null;
  instrumentName: string | null;
  unpriced: boolean;
}

export function standingPosition(
  row: InvestmentPositionRow,
  {
    positions,
    templates,
    transactions,
    history,
    asOfDate,
  }: {
    /** Every position, to tell which draws alone on its category. */
    positions: readonly InvestmentPositionRow[];
    templates: readonly RecurringTemplateWithCategory[];
    transactions: TransactionWithCategory[];
    /** The fund's monthly closes in euros, when they were read. */
    history?: Record<string, number>;
    /** The last day the position is still this DCA's. */
    asOfDate: string;
  },
): StandingPosition {
  const recurringById = new Map(
    templates.map((template) => [template.id, template]),
  );
  const template = row.recurring_template_id
    ? recurringById.get(row.recurring_template_id)
    : undefined;
  const instrument = instrumentOf(row, template);
  const links = linksOf(row, template);
  const carried = carriedFigures(
    row,
    template,
    categoriesOfOnePosition(positions, recurringById),
    transactions,
    history,
    asOfDate,
  );
  const holdsSomething =
    carried.totalInvested > 0 ||
    carried.shareCount !== null ||
    carried.typedValue !== null ||
    transactions.some(
      (tx) => tx.occurred_on <= asOfDate && isLinkedPurchase(tx, links),
    );
  return {
    figures: holdsSomething
      ? {
          initialBalance: carried.totalInvested,
          shareCount: carried.shareCount,
          currentValue: carried.typedValue,
        }
      : null,
    categoryId: links.categoryId,
    instrumentSymbol: instrument.symbol,
    instrumentName: instrument.name,
    unpriced: carried.laterAtCost > 0 && instrument.symbol !== null,
  };
}

/** A fund as a DCA or a position names it. */
export interface NamedInstrument {
  symbol: string | null;
  name: string | null;
}

function sameText(left: string | null, right: string | null): boolean {
  return (
    left !== null &&
    right !== null &&
    left.trim().toLowerCase() === right.trim().toLowerCase()
  );
}

/**
 * Whether a DCA went from one fund to another. Naming a fund for the first
 * time is not, nor is the same fund on another exchange.
 */
export function isAnotherFund(
  before: NamedInstrument,
  after: NamedInstrument,
): boolean {
  return (
    before.symbol !== null &&
    after.symbol !== null &&
    !sameText(before.symbol, after.symbol) &&
    !sameText(before.name, after.name)
  );
}

/**
 * The position a DCA takes over rather than opening a second one: the one no
 * DCA feeds, in the same wallet, holding the same fund. Where the fund says
 * nothing — every crypto position is bitcoin, and a DCA may name no fund —
 * it has to come from the same category as well, which only one that had a
 * DCA does; without a fund, under the same name too. Null when several would
 * do: nothing is guessed.
 */
export function positionToTakeOver(
  positions: readonly InvestmentPositionRow[],
  dca: {
    wallet: InvestmentWalletId;
    categoryId: string;
    name: string;
    instrumentSymbol: string | null;
  },
): InvestmentPositionRow | null {
  const free = positions.filter((row) => {
    if (row.recurring_template_id !== null || row.wallet !== dca.wallet) {
      return false;
    }
    if (isCryptoWallet(dca.wallet)) {
      return row.category_id === dca.categoryId;
    }
    if (dca.instrumentSymbol === null) {
      return (
        row.instrument_symbol === null &&
        row.category_id === dca.categoryId &&
        sameText(row.name, dca.name)
      );
    }
    return sameText(row.instrument_symbol, dca.instrumentSymbol);
  });
  const sameCategory = free.filter((row) => row.category_id === dca.categoryId);
  const candidates = sameCategory.length > 0 ? sameCategory : free;
  return candidates.length === 1 ? candidates[0]! : null;
}

function buildPositionItem(
  row: InvestmentPositionRow,
  transactions: TransactionWithCategory[],
  recurringById: Map<string, RecurringTemplateWithCategory>,
  categoriesById: Map<string, Category>,
  soleCategories: ReadonlySet<string>,
  liveQuotes: Record<string, number>,
  historicalQuotes: Record<string, Record<string, number>>,
  asOfDate: string,
  locale: Locale,
): InvestmentPositionItem {
  const template = row.recurring_template_id
    ? recurringById.get(row.recurring_template_id)
    : undefined;
  const category = row.category_id
    ? categoriesById.get(row.category_id)
    : template
      ? categoriesById.get(template.category_id)
      : undefined;
  const { symbol: instrumentSymbol, name: instrumentName } = instrumentOf(
    row,
    template,
  );
  const { totalInvested, shareCount, typedValue, laterAtCost } = carriedFigures(
    row,
    template,
    soleCategories,
    transactions,
    instrumentSymbol ? historicalQuotes[instrumentSymbol] : undefined,
    asOfDate,
  );
  const hasManualValue = typedValue !== null;
  const quotedPrice = instrumentSymbol
    ? liveQuotes[instrumentSymbol]
    : undefined;
  const hasMarketQuote =
    quotedPrice !== undefined && shareCount !== null && shareCount > 0;
  const autoMarketValue = hasMarketQuote
    ? Math.round((shareCount! * quotedPrice! + laterAtCost) * 100) / 100
    : null;
  const valuePinned = row.value_pinned === true;

  /*
   * Live first, and a typed figure only where it is either pinned or the last
   * thing available.
   *
   * The old order put `current_value` unconditionally first, which meant one
   * figure taken off a broker statement outranked the market forever — and
   * made `0` mean "worth nothing" rather than "no override". `034` split the
   * figure from the decision so this can read in the order a person would
   * expect: what I pinned, else what the market says, else what I typed, else
   * what it cost.
   */
  const valuationSource: ValuationSource =
    valuePinned && hasManualValue
      ? "pinned"
      : autoMarketValue !== null
        ? "live"
        : hasManualValue
          ? "manual"
          : "cost-basis";

  const marketValue =
    valuationSource === "pinned" || valuationSource === "manual"
      ? typedValue!
      : valuationSource === "live"
        ? autoMarketValue!
        : totalInvested;

  const gainLoss = marketValue - totalInvested;
  // A pinned position does not need a share count: its figure is the answer.
  // One with a symbol, no quote and no pin is the case the Positions tab
  // already prompts about.
  const needsShareCount =
    instrumentSymbol !== null && !hasMarketQuote && !valuePinned;

  return {
    id: row.id,
    walletId: row.wallet,
    recurringTemplateId: row.recurring_template_id,
    name: row.name,
    icon: category?.icon ?? template?.categories.icon ?? null,
    categoryId: row.category_id ?? template?.category_id ?? null,
    initialBalance: row.initial_balance,
    currentValue: typedValue,
    shareCount,
    instrumentSymbol,
    instrumentName,
    isin: row.isin ?? null,
    valuePinned,
    valuationSource,
    ongoingCharge:
      row.ongoing_charge === null || row.ongoing_charge === undefined
        ? null
        : Number(row.ongoing_charge),
    totalInvested,
    marketValue,
    gainLoss,
    hasManualValue,
    hasMarketQuote,
    needsShareCount,
    chartPoints: buildPositionChartPoints(
      row,
      transactions,
      template,
      totalInvested,
      marketValue,
      instrumentSymbol,
      historicalQuotes,
      asOfDate,
      locale,
    ),
  };
}

export function buildInvestmentPortfolio(
  categories: Category[],
  transactions: TransactionWithCategory[],
  positionRows: InvestmentPositionRow[],
  recurringTemplates: RecurringTemplateWithCategory[],
  liveQuotes: Record<string, number>,
  locale: Locale,
  asOfDate: string = todayIsoLocal(),
  historicalQuotes: Record<string, Record<string, number>> = {},
): InvestmentPortfolioSummary {
  const categoriesById = new Map(
    categories.map((category) => [category.id, category]),
  );
  const recurringById = new Map(
    recurringTemplates.map((template) => [template.id, template]),
  );
  // Only there can a purchase no template wrote — a Bitstack debit — be said
  // to be that position's.
  const soleCategories = categoriesOfOnePosition(positionRows, recurringById);

  const items = positionRows.map((row) =>
    buildPositionItem(
      row,
      transactions,
      recurringById,
      categoriesById,
      soleCategories,
      liveQuotes,
      historicalQuotes,
      asOfDate,
      locale,
    ),
  );

  const columns: InvestmentColumnSummary[] = INVESTMENT_WALLET_IDS.map(
    (walletId) => {
      const walletItems = items.filter((item) => item.walletId === walletId);
      const totalInvested = walletItems.reduce(
        (sum, item) => sum + item.totalInvested,
        0,
      );
      const totalMarketValue = walletItems.reduce(
        (sum, item) => sum + item.marketValue,
        0,
      );

      return {
        walletId,
        items: walletItems,
        totalInvested,
        totalMarketValue,
        totalGainLoss: totalMarketValue - totalInvested,
        hasMarketSnapshot: walletItems.some(
          (item) => item.hasManualValue || item.hasMarketQuote,
        ),
        chartPoints: buildColumnChartPoints(walletItems),
      };
    },
  );

  const totalInvested = columns.reduce(
    (sum, column) => sum + column.totalInvested,
    0,
  );
  const totalMarketValue = columns.reduce(
    (sum, column) => sum + column.totalMarketValue,
    0,
  );

  return {
    columns,
    totalInvested,
    totalMarketValue,
    totalGainLoss: totalMarketValue - totalInvested,
    hasMarketSnapshot: columns.some((column) => column.hasMarketSnapshot),
  };
}

export function portfolioHasActivity(
  portfolio: InvestmentPortfolioSummary,
): boolean {
  return portfolio.columns.some(
    (column) => column.items.length > 0 || column.totalInvested > 0,
  );
}

export function recurringTemplatesForWallet(
  walletId: InvestmentWalletId,
  templates: RecurringTemplateWithCategory[],
  trackedRecurringIds: Set<string>,
): RecurringTemplateWithCategory[] {
  return templates.filter((template) => {
    if (template.categories.type !== "investment") {
      return false;
    }

    if (template.categories.counts_toward_summary !== false) {
      return false;
    }

    if (trackedRecurringIds.has(template.id)) {
      return false;
    }

    return resolveWalletId(template.categories.name) === walletId;
  });
}

export function displayNameForRecurringTemplate(
  template: RecurringTemplateWithCategory,
): string {
  if (template.description?.trim()) {
    return template.description.trim();
  }

  if (template.instrument_name) {
    return template.instrument_name;
  }

  return template.categories.name;
}

/**
 * The orders a wallet's positions may be read in.
 *
 * Two, and deliberately no direction toggle. Each order has one reading that
 * is obviously the useful one — a list of names is looked *up* in, so it runs
 * A to Z; a list of amounts is scanned for the big ones, so it runs largest
 * first — and a reversed alphabet is a control nobody has ever wanted.
 */
/**
 * What a holding returned, in percent of everything put into it: the figure
 * beside its gain or loss. Null while there is nothing to measure — no money
 * in yet, or no value of its own (a holding valued at cost is worth exactly
 * what was paid, and "0 %" would read as a result).
 *
 * Distinct from the instrument's price move: this counts every contribution
 * at its own price, so a holding bought into all year rarely matches the
 * line of the share it holds.
 */
export function positionReturnPct(
  item: Pick<
    InvestmentPositionItem,
    "totalInvested" | "gainLoss" | "valuationSource"
  >,
): number | null {
  if (item.totalInvested <= 0 || item.valuationSource === "cost-basis") {
    return null;
  }
  return Math.round((item.gainLoss / item.totalInvested) * 10000) / 100;
}

export const POSITION_ORDERS = ["name", "invested"] as const;

export type PositionOrder = (typeof POSITION_ORDERS)[number];

/** What sorting needs from a position, so a test need not build a whole one. */
export interface SortablePosition {
  name: string;
  totalInvested: number;
}

/**
 * Positions in the order asked for, as a new array.
 *
 * `localeCompare` rather than `<`, because the holdings in a euro-zone
 * portfolio are not ASCII: raw comparison files "Élan" after "Zurich" and
 * every lower-case name after every upper-case one, which reads as no order
 * at all. `sensitivity: "base"` folds both case and accent, so the list is
 * alphabetical the way a person means it.
 *
 * Equal amounts fall back to the name. Without that, two holdings of the same
 * size would sit in whatever order the query happened to return them in, and
 * the list would appear to reshuffle itself between page loads for no reason
 * the reader could see.
 */
export function sortPositions<T extends SortablePosition>(
  items: readonly T[],
  order: PositionOrder,
): T[] {
  const byName = (left: T, right: T) =>
    left.name.localeCompare(right.name, undefined, { sensitivity: "base" });

  return [...items].sort((left, right) => {
    if (order === "name") {
      return byName(left, right);
    }

    const byInvested = right.totalInvested - left.totalInvested;
    return byInvested !== 0 ? byInvested : byName(left, right);
  });
}

/**
 * The symbols a portfolio needs priced: every position's and every
 * recurring purchase's, once each.
 */
export function portfolioQuoteSymbols(
  positions: readonly Pick<InvestmentPositionRow, "instrument_symbol">[],
  templates: readonly { instrument_symbol: string | null }[],
): string[] {
  const symbols = new Set<string>();
  for (const row of [...positions, ...templates]) {
    if (row.instrument_symbol) {
      symbols.add(row.instrument_symbol);
    }
  }
  return Array.from(symbols);
}

/**
 * A portfolio as the Plan reads it: what each wallet is worth today, the
 * wallet each position-linked recurring purchase goes into, and every
 * position with what it is, for the history each wallet follows
 * (`walletMixes`).
 */
export function planWealthFromPortfolio(
  portfolio: InvestmentPortfolioSummary,
): {
  wallets: Partial<Record<InvestmentWalletId, number>>;
  templateWallets: Record<string, InvestmentWalletId>;
  positions: PositionForMix[];
} {
  const wallets: Partial<Record<InvestmentWalletId, number>> = {};
  const templateWallets: Record<string, InvestmentWalletId> = {};
  const positions: PositionForMix[] = [];
  for (const column of portfolio.columns) {
    wallets[column.walletId] =
      (wallets[column.walletId] ?? 0) + column.totalMarketValue;
    for (const item of column.items) {
      if (item.recurringTemplateId) {
        templateWallets[item.recurringTemplateId] = column.walletId;
      }
      positions.push({
        walletId: column.walletId,
        marketValue: item.marketValue,
        isin: item.isin,
        instrumentSymbol: item.instrumentSymbol,
      });
    }
  }
  return { wallets, templateWallets, positions };
}
