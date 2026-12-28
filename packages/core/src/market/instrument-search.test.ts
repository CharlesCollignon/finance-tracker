import { afterEach, describe, expect, it, vi } from "vitest";

import {
  instrumentQueryKind,
  isIsinQuery,
  isValidInstrumentSymbol,
  normalizeInstrumentQuery,
  searchInstruments,
} from "./yahoo";

/**
 * Which queries reach Yahoo, and what is done when it does not know.
 *
 * The gate exists to swallow a half-typed ISIN, which matches nothing and
 * spends a request against an endpoint that rate-limits by IP. It had been
 * swallowing ordinary names too — every holding whose name is one short word
 * searched as if the instrument did not exist, which is how a portfolio ends
 * up with no identifiers on it — and after that the tickers with a digit.
 */

describe("instrumentQueryKind", () => {
  it("accepts a complete ISIN", () => {
    for (const isin of ["IE00B4L5Y983", "ie00 b4l5 y983", "FR0010315770"]) {
      expect(instrumentQueryKind(isin), isin).toBe("ready");
    }
  });

  it("waits for the end of a half-typed ISIN", () => {
    for (const start of [
      "IE00",
      "IE00B4L5",
      "FR001031",
      "US0207",
      "CA82509L",
    ]) {
      expect(instrumentQueryKind(start), start).toBe("partial-isin");
    }
  });

  it("says an ISIN is wrong rather than search for it", () => {
    expect(instrumentQueryKind("US88160R1016")).toBe("wrong-isin");
  });

  it("accepts short company names that are all letters", () => {
    for (const name of ["NVIDIA", "Intel", "Alphabet", "Meta", "Amundi"]) {
      expect(instrumentQueryKind(name), name).toBe("ready");
    }
  });

  it("accepts tickers with a digit in them", () => {
    for (const ticker of ["CW8", "PE500", "PSP5", "SP500", "CAC40", "LQQ3"]) {
      expect(instrumentQueryKind(ticker), ticker).toBe("ready");
    }
  });

  it("accepts a long fund name with spaces", () => {
    for (const name of [
      "iShares MSCI Europe Information Technology Sector",
      "Multi Units Luxembourg - Amundi STOXX Europe 600 Banks UCITS ETF Acc",
      // Twelve characters run together, and not an ISIN.
      "Stoxx Euro 600",
    ]) {
      expect(instrumentQueryKind(name), name).toBe("ready");
    }
  });

  it("still refuses what is too short or absurdly long", () => {
    for (const query of ["", "a", "x".repeat(121)]) {
      expect(instrumentQueryKind(query)).toBe("unusable");
    }
  });
});

describe("searchInstruments", () => {
  afterEach(() => vi.unstubAllGlobals());

  /** Yahoo's search and prices, and OpenFIGI's listings. */
  function market({
    search = [],
    listings = [],
    prices = {},
  }: {
    search?: Record<string, string>[];
    listings?: [ticker: string, exchCode: string][];
    prices?: Record<string, string>;
  }) {
    const hosts: string[] = [];
    vi.stubGlobal("fetch", async (address: string) => {
      const url = new URL(address);
      hosts.push(url.host);
      if (url.pathname.endsWith("/search")) {
        return Response.json({ quotes: search });
      }
      if (url.host === "api.openfigi.com") {
        return Response.json([
          {
            data: listings.map(([ticker, exchCode]) => ({ ticker, exchCode })),
          },
        ]);
      }
      const symbol = decodeURIComponent(url.pathname.split("/").at(-1)!);
      return prices[symbol]
        ? Response.json({
            chart: {
              result: [
                {
                  meta: {
                    symbol,
                    longName: prices[symbol],
                    regularMarketPrice: 12,
                    exchangeName: "GER",
                    instrumentType: "ETF",
                  },
                },
              ],
            },
          })
        : new Response("{}", { status: 404 });
    });
    return hosts;
  }

  it("asks no one else when Yahoo knows the ISIN", async () => {
    const hosts = market({
      search: [
        {
          symbol: "NVDA",
          longname: "NVIDIA",
          quoteType: "EQUITY",
          exchange: "NMS",
        },
      ],
    });
    expect(await searchInstruments("US67066G1040")).toEqual([
      expect.objectContaining({ symbol: "NVDA", isin: "US67066G1040" }),
    ]);
    expect(hosts).toEqual(["query1.finance.yahoo.com"]);
  });

  it("finds an ISIN Yahoo does not know through its listings", async () => {
    market({
      listings: [
        ["GOOGL", "US"],
        ["ABEA", "GR"],
        ["GOOGL", "SW"],
      ],
      prices: { GOOGL: "Alphabet Inc.", "ABEA.DE": "Alphabet Inc." },
    });
    const found = await searchInstruments("US02079K3059");
    expect(found.map(({ symbol }) => symbol)).toEqual(["GOOGL", "ABEA.DE"]);
    expect(found[0]!.isin).toBe("US02079K3059");
  });

  it("prefers a real listing to Stuttgart's, and keeps that one after it", async () => {
    market({
      search: [
        {
          symbol: "DE000A27Z304.SG",
          shortname: "Bitwise Physical Bitcoin ETP",
          quoteType: "MUTUALFUND",
          exchange: "STU",
        },
      ],
      listings: [["BTCE", "GY"]],
      prices: { "BTCE.DE": "Bitwise Physical Bitcoin ETC" },
    });
    expect(
      (await searchInstruments("DE000A27Z304")).map(({ symbol }) => symbol),
    ).toEqual(["BTCE.DE", "DE000A27Z304.SG"]);
  });

  it("sends a name without its accents, which Yahoo trips on", async () => {
    const asked = vi.fn(async (_address: string) =>
      Response.json({ quotes: [] }),
    );
    vi.stubGlobal("fetch", asked);
    await searchInstruments(" Société Générale ");
    expect(new URL(asked.mock.calls[0]![0]).searchParams.get("q")).toBe(
      "Societe Generale",
    );
  });

  it("asks again in one word when a name in two finds next to nothing", async () => {
    const quote = (symbol: string) => ({
      symbol,
      longname: "TotalEnergies SE",
      quoteType: "EQUITY",
    });
    vi.stubGlobal("fetch", async (address: string) =>
      Response.json({
        quotes:
          new URL(address).searchParams.get("q") === "totalenergies"
            ? [quote("TTE.PA"), quote("FP.VI")]
            : [quote("FP.VI")],
      }),
    );
    const found = await searchInstruments("total energies");
    expect(found.map(({ symbol }) => symbol)).toEqual(["FP.VI", "TTE.PA"]);
  });

  it("asks nothing of a wrong ISIN", async () => {
    const hosts = market({});
    expect(await searchInstruments("US88160R1016")).toEqual([]);
    expect(hosts).toEqual([]);
  });
});

describe("isIsinQuery", () => {
  it("is true only for the full twelve-character shape", () => {
    expect(isIsinQuery("IE00B4L5Y983")).toBe(true);
    expect(isIsinQuery(" ie00b4l5y983 ")).toBe(true);
    expect(isIsinQuery("IE00B4L5Y98")).toBe(false);
    // The last character is the check digit, and has to be the right one.
    expect(isIsinQuery("IE00B4L5Y98X")).toBe(false);
    expect(isIsinQuery("IE00B4L5Y984")).toBe(false);
  });
});

describe("normalizeInstrumentQuery", () => {
  it("uppercases and strips whitespace", () => {
    expect(normalizeInstrumentQuery(" ie00 b4l5 y983 ")).toBe("IE00B4L5Y983");
  });
});

describe("isValidInstrumentSymbol", () => {
  it("accepts the shapes the market uses", () => {
    for (const symbol of ["CW8.PA", "IWDA.AS", "BTC-EUR", "EURUSD=X", "NVDA"]) {
      expect(isValidInstrumentSymbol(symbol), symbol).toBe(true);
    }
  });

  it("refuses anything that could not be one", () => {
    expect(isValidInstrumentSymbol("")).toBe(false);
    expect(isValidInstrumentSymbol("../etc/passwd")).toBe(false);
    expect(isValidInstrumentSymbol("a b")).toBe(false);
  });
});
