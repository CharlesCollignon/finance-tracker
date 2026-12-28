/**
 * Between an ISIN and a listing, in both directions.
 *
 * Yahoo prices everything here and says little about identity. Asked for a
 * name, it never gives the ISIN; asked for an ISIN, it does not know one in
 * eight (Alphabet's A shares, half the French funds). Two public registers
 * fill the gap: ESMA's FIRDS, every instrument traded in the EU with its
 * ISIN and full name, and OpenFIGI, every listing an ISIN has.
 *
 * Neither guesses. An ISIN found by name is only given once OpenFIGI says
 * the listing in hand is one of its own.
 */

import { fetchJson } from "./fetch-json";

const FIRDS_URL =
  "https://registers.esma.europa.eu/solr/esma_registers_firds/select";
const FIGI_URL = "https://api.openfigi.com/v3/mapping";

/** OpenFIGI takes ten questions in a call without a key. */
const FIGI_BATCH = 10;
/** ISINs weighed for one name: past that, the name says too little. */
const MAX_CANDIDATES = 20;
export const ISIN_REGEX = /^[A-Z]{2}[A-Z0-9]{9}[0-9]$/;

/**
 * Whether the twelve characters hold together. The last one is computed from
 * the others (Luhn, letters counted from 10), so one mistyped digit shows.
 */
export function isValidIsin(value: string): boolean {
  if (!ISIN_REGEX.test(value)) {
    return false;
  }
  const digits = Array.from(value, (sign) => parseInt(sign, 36)).join("");
  let sum = 0;
  for (let index = 0; index < digits.length; index += 1) {
    const digit = Number(digits[digits.length - 1 - index]);
    const weighed = index % 2 === 1 ? digit * 2 : digit;
    sum += weighed > 9 ? weighed - 9 : weighed;
  }
  return sum % 10 === 0;
}

/** Stuttgart's symbols on Yahoo are the ISIN itself: "FR001400U5Q4.SG". */
export function isinInSymbol(symbol: string | null): string | null {
  const candidate = symbol
    ?.trim()
    .toUpperCase()
    .match(/^(.{12})\.SG$/)?.[1];
  return candidate && isValidIsin(candidate) ? candidate : null;
}

/**
 * The same exchange as Yahoo writes it, after the ticker, and as OpenFIGI
 * does, in a code of its own. In the order a French holder would want them:
 * the euro first, then where it is quoted at home.
 */
const VENUES: readonly { suffix: string; codes: readonly string[] }[] = [
  { suffix: ".PA", codes: ["FP"] },
  { suffix: ".AS", codes: ["NA"] },
  { suffix: ".DE", codes: ["GY", "GR"] },
  { suffix: ".MI", codes: ["IM"] },
  { suffix: ".BR", codes: ["BB"] },
  { suffix: ".LS", codes: ["PL"] },
  { suffix: ".MC", codes: ["SM"] },
  { suffix: ".IR", codes: ["ID"] },
  { suffix: ".VI", codes: ["AV"] },
  { suffix: ".HE", codes: ["FH"] },
  { suffix: ".F", codes: ["GF"] },
  { suffix: "", codes: ["US", "UN", "UW", "UQ", "UA", "UR", "UP", "UF"] },
  { suffix: ".L", codes: ["LN"] },
  { suffix: ".SW", codes: ["SW", "SE"] },
  { suffix: ".CO", codes: ["DC"] },
  { suffix: ".ST", codes: ["SS"] },
  { suffix: ".OL", codes: ["NO"] },
  { suffix: ".TO", codes: ["CT", "CN"] },
  { suffix: ".HK", codes: ["HK"] },
  { suffix: ".T", codes: ["JT", "JP"] },
  // Germany's regional floors, where some brokers buy: known, asked last.
  { suffix: ".MU", codes: ["GM"] },
  { suffix: ".DU", codes: ["GD"] },
  { suffix: ".HM", codes: ["GH"] },
  { suffix: ".HA", codes: ["GI"] },
  { suffix: ".BE", codes: ["GB"] },
  { suffix: ".SG", codes: ["GS"] },
];

interface FigiListing {
  ticker?: string;
  exchCode?: string;
}

/** Share classes: "BRK-B" at Yahoo is "BRK/B" there, "NOVO-B" is "NOVOB". */
function bareTicker(ticker: string): string {
  return ticker.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Every listing of each ISIN, in the order asked. */
async function listingsOf(isins: readonly string[]): Promise<FigiListing[][]> {
  const answers: FigiListing[][] = [];
  for (let start = 0; start < isins.length; start += FIGI_BATCH) {
    const batch = isins.slice(start, start + FIGI_BATCH);
    const answer = await fetchJson<{ data?: FigiListing[] }[]>(FIGI_URL, {
      body: batch.map((idValue) => ({ idType: "ID_ISIN", idValue })),
    });
    answers.push(...batch.map((_, index) => answer[index]?.data ?? []));
  }
  return answers;
}

/**
 * The symbols Yahoo would list an ISIN under, best first. Whether it does is
 * for the caller to ask: the codes are translated, not checked.
 */
export async function symbolsOfIsin(isin: string): Promise<string[]> {
  const [listings = []] = await listingsOf([isin]);
  // An American share is quoted at home first; its euro lines are thin.
  const venues = isin.startsWith("US")
    ? [...VENUES].sort(
        (left, right) =>
          Number(right.suffix === "") - Number(left.suffix === ""),
      )
    : VENUES;

  const symbols = venues.flatMap(({ suffix, codes }) => {
    const ticker = codes
      .map((code) => listings.find((row) => row.exchCode === code)?.ticker)
      .find(Boolean);
    return ticker ? [`${ticker.replace("/", "-")}${suffix}`] : [];
  });
  return [...new Set(symbols)];
}

/** Said of so many instruments that a register leaves them out or cuts them. */
const FILLER = new Set(
  (
    "the inc corp corporation co company ltd limited plc sa se ag nv ab asa " +
    "holding holdings group societe europeenne anonyme en commandite par " +
    "actions public index solutions " +
    "ucits etf etc etp fund acc dist accumulation accumulating distributing " +
    "usd eur gbp chf hedged and of de et cl class"
  ).split(" "),
);

/** "Hermès" as the market's own indexes write it: "Hermes". */
export function withoutAccents(name: string): string {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * The words of a name worth asking a register for, in their order. A word
 * with an apostrophe is asked for with and without: "L'OREAL" and
 * "MCDONALD'S" are one word there, and L'Air Liquide is "AIR LIQUIDE".
 */
export function nameWords(name: string): string[] {
  const words = withoutAccents(name)
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/[^a-z0-9&']+/g, " ")
    .split(" ")
    .flatMap((written) => {
      const word = written.replace(/^[dl]'|'s?$/g, "").replace(/'/g, "");
      return word.length < 2 || FILLER.has(word)
        ? []
        : [written.includes("'") ? `(${word} OR "${written}")` : word];
    });
  return [...new Set(words)];
}

/** The ISINs of what is traded under these words, in the EU's register. */
async function isinsNamed(words: readonly string[]): Promise<string[]> {
  const params = new URLSearchParams({
    q: `gnr_full_name:(${words.join(" AND ")})`,
    // Shares, funds and gold or crypto trackers, where people hold them:
    // the register's millions of warrants would drown the one that is meant.
    fq:
      "gnr_cfi_code:(E* OR C* OR DA*) AND " +
      "mic:(XPAR OR ETFP OR XAMS OR XETA OR XETB OR FRAA OR BGEM OR MTAH)",
    fl: "isin",
    rows: "200",
    wt: "json",
  });
  const answer = await fetchJson<{
    response?: { docs?: { isin?: string }[] };
  }>(`${FIRDS_URL}?${params.toString()}`);
  const isins = (answer.response?.docs ?? []).flatMap(({ isin }) =>
    isin && isValidIsin(isin) ? [isin] : [],
  );
  return [...new Set(isins)].slice(0, MAX_CANDIDATES);
}

/**
 * The ISIN behind a listing found by name, or null: a register that is away,
 * a name it writes otherwise, or a listing no candidate owns up to.
 */
export async function findIsin(instrument: {
  symbol: string;
  name: string;
}): Promise<string | null> {
  const symbol = instrument.symbol.trim().toUpperCase();
  const written = isinInSymbol(symbol);
  if (written) {
    return written;
  }

  const dot = symbol.lastIndexOf(".");
  const suffix = dot === -1 ? "" : symbol.slice(dot);
  const ticker = bareTicker(dot === -1 ? symbol : symbol.slice(0, dot));
  const codes = VENUES.find((venue) => venue.suffix === suffix)?.codes;
  const words = nameWords(instrument.name);
  if (!codes || !ticker || words.length === 0) {
    return null;
  }

  // The whole name, then how it starts: a register may stop at "LVMH".
  const starts = new Set([words.length, Math.ceil(words.length * 0.6), 1]);
  const seen = new Set<string>();
  try {
    for (const count of starts) {
      const candidates = (await isinsNamed(words.slice(0, count))).filter(
        (isin) => !seen.has(isin),
      );
      candidates.forEach((isin) => seen.add(isin));
      const listings = await listingsOf(candidates);
      const match = candidates.find((_, index) =>
        listings[index]!.some(
          (row) =>
            bareTicker(row.ticker ?? "") === ticker &&
            codes.includes(row.exchCode ?? ""),
        ),
      );
      if (match) {
        return match;
      }
    }
  } catch {
    return null;
  }
  return null;
}
