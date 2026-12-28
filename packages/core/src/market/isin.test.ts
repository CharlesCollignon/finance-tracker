import { afterEach, describe, expect, it, vi } from "vitest";

import {
  findIsin,
  isinInSymbol,
  isValidIsin,
  nameWords,
  symbolsOfIsin,
} from "./isin";

type Listing = [ticker: string, exchCode: string];

/** ESMA's register by the words asked for, and OpenFIGI by ISIN. */
function registers({
  named = {},
  listed = {},
}: {
  named?: Record<string, string[]>;
  listed?: Record<string, Listing[]>;
}) {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (url.startsWith("https://registers.esma.europa.eu")) {
      const words = new URL(url).searchParams
        .get("q")!
        .replace(/^gnr_full_name:\(|\)$/g, "");
      asked.push(words);
      return Response.json({
        response: { docs: (named[words] ?? []).map((isin) => ({ isin })) },
      });
    }
    const questions = JSON.parse(String(init.body)) as { idValue: string }[];
    return Response.json(
      questions.map(({ idValue }) =>
        listed[idValue]
          ? {
              data: listed[idValue].map(([ticker, exchCode]) => ({
                ticker,
                exchCode,
              })),
            }
          : { warning: "No identifier found." },
      ),
    );
  });
  return asked;
}

afterEach(() => vi.unstubAllGlobals());

describe("isValidIsin", () => {
  it("accepts real ones", () => {
    for (const isin of [
      "US88160R1014",
      "US02079K3059",
      "FR0000121014",
      "IE00B4L5Y983",
      "XS2376095068",
    ]) {
      expect(isValidIsin(isin), isin).toBe(true);
    }
  });

  it("notices one wrong digit, and what is not one at all", () => {
    expect(isValidIsin("US88160R1016")).toBe(false);
    expect(isValidIsin("IE00B4L5Y98")).toBe(false);
    expect(isValidIsin("ie00b4l5y983")).toBe(false);
  });
});

describe("isinInSymbol", () => {
  it("reads Stuttgart's symbols and no others", () => {
    expect(isinInSymbol("FR001400U5Q4.SG")).toBe("FR001400U5Q4");
    expect(isinInSymbol("MOH.SG")).toBeNull();
    expect(isinInSymbol("CW8.PA")).toBeNull();
    expect(isinInSymbol(null)).toBeNull();
  });
});

describe("nameWords", () => {
  it("keeps what sets an instrument apart", () => {
    expect(nameWords("Hermès International Société en commandite")).toEqual([
      "hermes",
      "international",
    ]);
    expect(nameWords("L’Air Liquide S.A.")).toEqual([
      `(air OR "l'air")`,
      "liquide",
    ]);
    expect(nameWords("McDonald's Corporation")).toEqual([
      `(mcdonald OR "mcdonald's")`,
    ]);
    expect(
      nameWords(
        "Amundi Index Solutions - Amundi MSCI World Swap UCITS ETF EUR Acc",
      ),
    ).toEqual(["amundi", "msci", "world", "swap"]);
    expect(nameWords("BNP Paribas Easy S&P 500 UCITS ETF EUR C")).toEqual([
      "bnp",
      "paribas",
      "easy",
      "s&p",
      "500",
    ]);
  });
});

describe("symbolsOfIsin", () => {
  it("puts an American share's own listing first", async () => {
    registers({
      listed: {
        US02079K3059: [
          ["ABEA", "GR"],
          ["GOOGL", "US"],
          ["GOOG1EUR", "EO"],
        ],
      },
    });
    expect(await symbolsOfIsin("US02079K3059")).toEqual(["GOOGL", "ABEA.DE"]);
  });

  it("puts the euro first for a fund, and writes share classes Yahoo's way", async () => {
    registers({
      listed: {
        IE00B53L3W79: [
          ["CSX5", "LN"],
          ["SXRT", "GR"],
          ["CSX5", "NA"],
        ],
        US0846707026: [["BRK/B", "US"]],
      },
    });
    expect(await symbolsOfIsin("IE00B53L3W79")).toEqual([
      "CSX5.AS",
      "SXRT.DE",
      "CSX5.L",
    ]);
    expect(await symbolsOfIsin("US0846707026")).toEqual(["BRK-B"]);
  });
});

describe("findIsin", () => {
  it("gives the ISIN whose listing it is, among several of one name", async () => {
    registers({
      named: { alphabet: ["US02079K1079", "US02079K3059"] },
      listed: {
        US02079K1079: [["GOOG", "US"]],
        US02079K3059: [["GOOGL", "US"]],
      },
    });
    expect(await findIsin({ symbol: "GOOGL", name: "Alphabet Inc." })).toBe(
      "US02079K3059",
    );
  });

  it("asks again with fewer words when the register writes the name short", async () => {
    const asked = registers({
      named: { "rheinmetall defence": [], rheinmetall: ["DE0007030009"] },
      listed: { DE0007030009: [["RHM", "GY"]] },
    });
    expect(
      await findIsin({ symbol: "RHM.DE", name: "Rheinmetall Defence AG" }),
    ).toBe("DE0007030009");
    expect(asked).toEqual(["rheinmetall AND defence", "rheinmetall"]);
  });

  it("never gives one that no listing confirms", async () => {
    registers({
      named: { tesla: ["US88160R1014"] },
      listed: { US88160R1014: [["TL0", "GR"]] },
    });
    // The same ticker on another exchange is another instrument.
    expect(await findIsin({ symbol: "TL0.PA", name: "Tesla" })).toBeNull();
    expect(await findIsin({ symbol: "TSLT", name: "Tesla" })).toBeNull();
  });

  it("answers null, not an error, when a register is away", async () => {
    vi.stubGlobal(
      "fetch",
      async () => new Response("Gateway Time-out", { status: 504 }),
    );
    expect(await findIsin({ symbol: "NVDA", name: "NVIDIA" })).toBeNull();
  });

  it("asks nobody when the symbol says it, or when there is nothing to ask", async () => {
    const asked = registers({});
    expect(await findIsin({ symbol: "XS2376095068.SG", name: "Invesco" })).toBe(
      "XS2376095068",
    );
    expect(await findIsin({ symbol: "ABC.XYZ", name: "Abc" })).toBeNull();
    expect(await findIsin({ symbol: "NVDA", name: "" })).toBeNull();
    expect(asked).toEqual([]);
  });
});
