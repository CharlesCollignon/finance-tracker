import { fetchJson } from "./fetch-json";
import {
  isinInSymbol,
  ISIN_REGEX,
  isValidIsin,
  symbolsOfIsin,
  withoutAccents,
} from "./isin";

export interface InstrumentSearchResult {
  symbol: string;
  name: string;
  exchange: string;
  quoteType: string;
  isin?: string;
}

interface YahooSearchQuote {
  symbol?: string;
  shortname?: string;
  longname?: string;
  quoteType?: string;
  exchange?: string;
  isin?: string;
}

interface YahooSearchResponse {
  quotes?: YahooSearchQuote[];
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      meta?: {
        regularMarketPrice?: number;
        currency?: string;
        symbol?: string;
        longName?: string;
        shortName?: string;
        exchangeName?: string;
        instrumentType?: string;
      };
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
  };
}

export interface MonthlyClosePoint {
  /** YYYY-MM */
  month: string;
  close: number;
}

const SEARCH_URL = "https://query1.finance.yahoo.com/v1/finance/search";
const CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart";

const ALLOWED_QUOTE_TYPES = new Set(["ETF", "EQUITY", "MUTUALFUND"]);

const SYMBOL_REGEX = /^[A-Za-z0-9][A-Za-z0-9._^=-]{0,31}$/;

export function isValidInstrumentSymbol(symbol: string): boolean {
  return SYMBOL_REGEX.test(symbol.trim());
}

export function normalizeInstrumentQuery(query: string): string {
  return query.trim().toUpperCase().replace(/\s+/g, "");
}

export function isIsinQuery(query: string): boolean {
  return isValidIsin(normalizeInstrumentQuery(query));
}

/** Where the ISINs held in France come from: enough to tell one half-typed. */
const ISIN_START = /^(IE|LU|FR|US|DE|NL|GB|CH|XS|BE|ES|IT|JE)[0-9]/;

/**
 * What a query is, before it costs anything.
 *
 * The rule that matters is the half-typed ISIN: `IE00B4L5` on its way to
 * `IE00B4L5Y983` matches nothing and wastes a request against an endpoint that
 * rate-limits by IP. The test for it has twice been too broad. "Two letters
 * then alphanumerics" was also every short company name, so NVIDIA came back
 * empty; adding "with a digit in it" still held back the tickers French
 * holders know best, CW8 and PE500, telling them to keep typing. So a short
 * one has to start the way an ISIN held here does, and past six characters,
 * where tickers stop, the shape alone is enough.
 *
 * `wrong-isin` is a whole one whose last character does not follow from the
 * others: a slip of the finger, which nothing would ever match.
 *
 * Length is measured on the raw query rather than the space-stripped one, so a
 * fund's full name is not refused for being wordy.
 */
export type InstrumentQueryKind =
  "ready" | "partial-isin" | "wrong-isin" | "unusable";

export function instrumentQueryKind(query: string): InstrumentQueryKind {
  const normalized = normalizeInstrumentQuery(query);
  const trimmed = query.trim();

  if (isIsinQuery(normalized)) {
    return "ready";
  }

  // Words are a name, whatever they spell run together: "Stoxx Euro 600".
  if (!trimmed.includes(" ")) {
    if (ISIN_REGEX.test(normalized)) {
      return "wrong-isin";
    }
    if (
      /^[A-Z]{2}[A-Z0-9]*[0-9][A-Z0-9]*$/.test(normalized) &&
      normalized.length < 12 &&
      (normalized.length > 6 || ISIN_START.test(normalized))
    ) {
      return "partial-isin";
    }
  }

  return trimmed.length >= 2 && trimmed.length <= 120 ? "ready" : "unusable";
}

function rankSearchResults(
  results: InstrumentSearchResult[],
  isinSearch: boolean,
): InstrumentSearchResult[] {
  if (!isinSearch) {
    return results;
  }

  const score = (item: InstrumentSearchResult) => {
    let value = 0;
    if (item.quoteType === "ETF") {
      value += 10;
    }
    if (item.exchange === "PAR") {
      value += 8;
    }
    if (item.symbol.endsWith(".PA")) {
      value += 5;
    }
    if (item.quoteType === "MUTUALFUND") {
      value -= 6;
    }
    return value;
  };

  return [...results].sort((a, b) => score(b) - score(a));
}

function mapQuote(
  quote: YahooSearchQuote,
  searchedIsin?: string,
): InstrumentSearchResult | null {
  if (
    !quote.symbol ||
    !quote.quoteType ||
    !ALLOWED_QUOTE_TYPES.has(quote.quoteType)
  ) {
    return null;
  }

  return {
    symbol: quote.symbol,
    name: quote.longname ?? quote.shortname ?? quote.symbol,
    exchange: quote.exchange ?? "",
    quoteType: quote.quoteType,
    isin: quote.isin ?? searchedIsin ?? isinInSymbol(quote.symbol) ?? undefined,
  };
}

/** What Yahoo's own search answers, best first. */
async function askYahoo(
  q: string,
  { isin, fuzzy }: { isin?: string; fuzzy: boolean },
): Promise<InstrumentSearchResult[]> {
  const params = new URLSearchParams({
    q,
    quotesCount: "12",
    newsCount: "0",
    enableFuzzyQuery: String(fuzzy),
    quotesQueryId: "tss_match_phrase_query",
  });
  const data = await fetchJson<YahooSearchResponse>(
    `${SEARCH_URL}?${params.toString()}`,
  );
  return rankSearchResults(
    (data.quotes ?? [])
      .map((quote) => mapQuote(quote, isin))
      .filter((quote): quote is InstrumentSearchResult => quote !== null),
    isin !== undefined,
  );
}

/** Both lists, the first one's order kept, and nothing twice. */
function joined(
  first: readonly InstrumentSearchResult[],
  then: readonly InstrumentSearchResult[],
): InstrumentSearchResult[] {
  return [
    ...first,
    ...then.filter(
      ({ symbol }) => !first.some((found) => found.symbol === symbol),
    ),
  ];
}

/** Fewer matches than this, and a name is asked for again in one word. */
const FEW_RESULTS = 3;

export async function searchInstruments(
  query: string,
): Promise<InstrumentSearchResult[]> {
  if (instrumentQueryKind(query) !== "ready") {
    return [];
  }

  // An ISIN goes up normalised — uppercase, no spaces, which is the only
  // form it matches in.
  const isin = normalizeInstrumentQuery(query);
  if (isIsinQuery(isin)) {
    const results = await askYahoo(isin, { isin, fuzzy: false });
    return results.some(isMainListing)
      ? results
      : joined(await searchByListing(isin).catch(() => []), results);
  }

  // A name goes up as typed: stripping the spaces out of "iShares Core MSCI
  // World" leaves one long token that Yahoo has no reason to match, and the
  // words are what the match is made of. Without its accents, though:
  // "Hermès" finds Hims & Hers, "Hermes" finds it.
  const name = withoutAccents(query.trim());
  const results = await askYahoo(name, { fuzzy: true });
  if (results.length >= FEW_RESULTS || !name.includes(" ")) {
    return results;
  }
  // "Total Energies" is one word to its own market.
  return joined(
    results,
    await askYahoo(name.replaceAll(" ", ""), { fuzzy: false }).catch(() => []),
  );
}

/**
 * Not Stuttgart's line, which has a price and nothing else, nor an American
 * over-the-counter one, quoted in dollars and seldom traded.
 */
function isMainListing({ symbol, exchange }: InstrumentSearchResult): boolean {
  return !symbol.endsWith(".SG") && exchange !== "PNK";
}

/** Listings tried for an ISIN Yahoo's search does not know. */
const MAX_LISTINGS = 5;

/**
 * An ISIN Yahoo prices without knowing it does: the tickers come from
 * OpenFIGI, and only those Yahoo has a price for are kept.
 */
async function searchByListing(
  isin: string,
): Promise<InstrumentSearchResult[]> {
  const symbols = (await symbolsOfIsin(isin)).filter(isValidInstrumentSymbol);
  const found = await Promise.all(
    symbols.slice(0, MAX_LISTINGS).map(async (symbol) => {
      try {
        const { chart } = await fetchJson<YahooChartResponse>(
          `${CHART_URL}/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
        );
        const meta = chart?.result?.[0]?.meta;
        if (!meta?.symbol || !meta.regularMarketPrice) {
          return null;
        }
        return {
          symbol: meta.symbol,
          name: meta.longName ?? meta.shortName ?? meta.symbol,
          exchange: meta.exchangeName ?? "",
          quoteType: meta.instrumentType ?? "",
          isin,
        };
      } catch {
        return null;
      }
    }),
  );
  return found.filter((listing) => listing !== null);
}

export interface InstrumentQuote {
  symbol: string;
  price: number;
  currency: string;
}

export async function fetchInstrumentQuote(
  symbol: string,
): Promise<InstrumentQuote> {
  if (!isValidInstrumentSymbol(symbol)) {
    throw new Error("Invalid instrument symbol");
  }
  const encoded = encodeURIComponent(symbol.trim());
  const params = new URLSearchParams({
    interval: "1d",
    range: "1d",
  });

  const data = await fetchJson<YahooChartResponse>(
    `${CHART_URL}/${encoded}?${params.toString()}`,
  );

  const meta = data.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;

  if (!meta?.symbol || price === undefined || price <= 0) {
    throw new Error(`No price available for ${symbol}`);
  }

  return {
    symbol: meta.symbol,
    price,
    currency: meta.currency ?? "EUR",
  };
}

export function computeSharesAmount(shareCount: number, price: number): number {
  return Math.round(shareCount * price * 100) / 100;
}

function monthKeyFromUnix(seconds: number): string {
  const date = new Date(seconds * 1000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

/** Monthly closes for an instrument, as far back as it has been quoted. */
export async function fetchMonthlyCloses(
  symbol: string,
): Promise<{ currency: string; points: MonthlyClosePoint[] }> {
  if (!isValidInstrumentSymbol(symbol)) {
    throw new Error("Invalid instrument symbol");
  }
  const encoded = encodeURIComponent(symbol.trim());
  const params = new URLSearchParams({
    interval: "1mo",
    range: "max",
  });

  const data = await fetchJson<YahooChartResponse>(
    `${CHART_URL}/${encoded}?${params.toString()}`,
  );

  const result = data.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];
  const currency = result?.meta?.currency ?? "EUR";

  const byMonth = new Map<string, number>();
  for (let index = 0; index < timestamps.length; index += 1) {
    const close = closes[index];
    const ts = timestamps[index];
    if (
      ts === undefined ||
      close === null ||
      close === undefined ||
      close <= 0
    ) {
      continue;
    }
    byMonth.set(monthKeyFromUnix(ts), close);
  }

  const points = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, close]) => ({ month, close }));

  return { currency, points };
}

export interface DatedClosePoint {
  /** YYYY-MM-DD, UTC. */
  date: string;
  close: number;
}

export interface DatedCloseOptions {
  /** Yahoo `range`: 1mo, 1y, 5y, max… */
  range?: string;
  /** Yahoo `interval`: 1d, 1wk, 1mo… */
  interval?: string;
}

function dateKeyFromUnix(seconds: number): string {
  const date = new Date(seconds * 1000);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Closes with their day kept, oldest first.
 *
 * The sibling of `fetchMonthlyCloses`, which buckets by month because the
 * position charts are monthly. A price line asked for over one month needs the
 * days, so this one keeps them and lets the caller decide what to thin out.
 */
export async function fetchDatedCloses(
  symbol: string,
  options: DatedCloseOptions = {},
): Promise<{ currency: string; points: DatedClosePoint[] }> {
  if (!isValidInstrumentSymbol(symbol)) {
    throw new Error("Invalid instrument symbol");
  }
  const encoded = encodeURIComponent(symbol.trim());
  const params = new URLSearchParams({
    interval: options.interval ?? "1d",
    range: options.range ?? "max",
  });

  const data = await fetchJson<YahooChartResponse>(
    `${CHART_URL}/${encoded}?${params.toString()}`,
  );

  const result = data.chart?.result?.[0];
  const timestamps = result?.timestamp ?? [];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];
  const currency = result?.meta?.currency ?? "EUR";

  const byDate = new Map<string, number>();
  for (let index = 0; index < timestamps.length; index += 1) {
    const close = closes[index];
    const ts = timestamps[index];
    if (
      ts === undefined ||
      close === null ||
      close === undefined ||
      close <= 0
    ) {
      continue;
    }
    byDate.set(dateKeyFromUnix(ts), close);
  }

  const points = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, close]) => ({ date, close }));

  return { currency, points };
}

export interface InstrumentPriceHistory {
  currency: string;
  /** Daily closes over the last year. Empty if the listing gives none. */
  daily: DatedClosePoint[];
  /** Monthly closes over the instrument's whole life. */
  monthly: DatedClosePoint[];
}

/**
 * An instrument's price at two grains, because one will not do.
 *
 * Asking for `range=max&interval=1d` looks like it should answer everything at
 * once. Yahoo accepts it and quietly answers monthly — a world tracker listed
 * in 2009 comes back as 208 points, which is one a month, and a "last 30 days"
 * slice of that is two points and a straight line between them. The daily grain
 * only survives over a short range.
 *
 * So: a year of days for the near ranges, and a lifetime of months for the far
 * ones, fetched together. Two requests per symbol, which is what the page spent
 * on position history before it stopped drawing it — and Yahoo rate-limits by
 * IP hard enough that `quote-source.ts` carries a circuit breaker, so the
 * budget is worth keeping flat.
 */
export async function fetchInstrumentPriceHistory(
  symbol: string,
): Promise<InstrumentPriceHistory> {
  const [daily, monthly] = await Promise.all([
    fetchDatedCloses(symbol, { range: "1y", interval: "1d" }).catch(() => ({
      currency: "",
      points: [] as DatedClosePoint[],
    })),
    fetchDatedCloses(symbol, { range: "max", interval: "1mo" }),
  ]);

  return {
    currency: monthly.currency || daily.currency || "EUR",
    daily: daily.points,
    monthly: monthly.points,
  };
}
