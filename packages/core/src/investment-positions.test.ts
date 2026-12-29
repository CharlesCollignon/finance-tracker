import { describe, expect, it } from "vitest";

import {
  buildInvestmentPortfolio,
  isAnotherFund,
  positionReturnPct,
  positionToTakeOver,
  sortPositions,
  standingPosition,
  type InvestmentPositionItem,
  type InvestmentPositionRow,
} from "./investment-positions";
import { investmentPositionSchema } from "./validations/investments";
import type {
  Category,
  RecurringTemplateWithCategory,
  TransactionWithCategory,
} from "./types/database";

const TODAY = "2026-09-14";

/**
 * How a holding gets its value.
 *
 * This is the app's oldest piece of load-bearing arithmetic and it had no test
 * of its own until the precedence changed. Four answers, in order: a figure
 * the user pinned, the market, a figure they typed that no quote could
 * replace, and what it cost. Getting the order wrong is not a visual bug — it
 * is a wrong number on the dashboard, stated with the same confidence as a
 * right one.
 */

function row(
  partial: Partial<InvestmentPositionRow> = {},
): InvestmentPositionRow {
  return {
    id: "pos-1",
    wallet: "cto",
    recurring_template_id: null,
    name: "World tracker",
    category_id: null,
    initial_balance: 10000,
    current_value: null,
    share_count: null,
    instrument_symbol: null,
    instrument_name: null,
    ongoing_charge: null,
    ...partial,
  };
}

/** One position through the real builder, as the app sees it. */
function value(
  positionRow: InvestmentPositionRow,
  liveQuotes: Record<string, number> = {},
): InvestmentPositionItem {
  const categories: Category[] = [];
  const transactions: TransactionWithCategory[] = [];
  const templates: RecurringTemplateWithCategory[] = [];

  const portfolio = buildInvestmentPortfolio(
    categories,
    transactions,
    [positionRow],
    templates,
    liveQuotes,
    "en",
    TODAY,
  );

  const item = portfolio.columns
    .flatMap((column) => column.items)
    .find((candidate) => candidate.id === positionRow.id);

  if (!item) {
    throw new Error("the builder dropped the position");
  }
  return item;
}

describe("valuation precedence", () => {
  it("values from the market when there is a quote and a share count", () => {
    const item = value(
      row({ instrument_symbol: "SWDA.AS", share_count: 100 }),
      { "SWDA.AS": 112.5 },
    );

    expect(item.valuationSource).toBe("live");
    expect(item.marketValue).toBe(11250);
    expect(item.gainLoss).toBe(1250);
  });

  /**
   * The reported bug, as a test.
   *
   * A figure typed off a broker statement used to outrank the market forever.
   * Now it is a fallback, and the market moves the dashboard.
   */
  it("prefers the market over a figure that was merely typed", () => {
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        share_count: 100,
        current_value: 9000,
      }),
      { "SWDA.AS": 112.5 },
    );

    expect(item.valuationSource).toBe("live");
    expect(item.marketValue).toBe(11250);
  });

  it("uses the typed figure when it has been pinned", () => {
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        share_count: 100,
        current_value: 9000,
        value_pinned: true,
      }),
      { "SWDA.AS": 112.5 },
    );

    expect(item.valuationSource).toBe("pinned");
    expect(item.marketValue).toBe(9000);
  });

  it("falls back to the typed figure when no quote can be had", () => {
    const item = value(row({ current_value: 9000 }));

    expect(item.valuationSource).toBe("manual");
    expect(item.marketValue).toBe(9000);
  });

  it("falls back to the typed figure when shares are unknown", () => {
    // A quote is useless without a share count, so the figure survives.
    const item = value(
      row({ instrument_symbol: "SWDA.AS", current_value: 9000 }),
      { "SWDA.AS": 112.5 },
    );

    expect(item.valuationSource).toBe("manual");
    expect(item.marketValue).toBe(9000);
  });

  it("falls back to what it cost when nothing else is known", () => {
    const item = value(row());

    expect(item.valuationSource).toBe("cost-basis");
    expect(item.marketValue).toBe(10000);
    // Cost basis means no gain can be claimed, which is the honest answer
    // rather than zero growth being presented as a measurement.
    expect(item.gainLoss).toBe(0);
  });

  /**
   * The same bug, from the other direction.
   *
   * The web form maps 0 to null before saving, but the phone writes the field
   * straight through and rows predating the fix still hold zeros — so the
   * guard has to be here, where both clients pass.
   */
  it("treats a stored zero as no override, whatever wrote it", () => {
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        share_count: 100,
        current_value: 0,
      }),
      { "SWDA.AS": 112.5 },
    );

    expect(item.valuationSource).toBe("live");
    expect(item.marketValue).toBe(11250);
    expect(item.hasManualValue).toBe(false);
  });

  it("falls back to cost basis for a stored zero with no quote", () => {
    // Not zero: a holding that cost 10,000 and cannot be priced is worth
    // 10,000 as far as anything honest can say.
    const item = value(row({ current_value: 0 }));
    expect(item.valuationSource).toBe("cost-basis");
    expect(item.marketValue).toBe(10000);
  });

  it("ignores a pin with no figure behind it", () => {
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        share_count: 100,
        value_pinned: true,
      }),
      { "SWDA.AS": 112.5 },
    );

    // Pinning nothing cannot mean "worth nothing".
    expect(item.valuationSource).toBe("live");
    expect(item.marketValue).toBe(11250);
  });

  it("treats a missing pin flag as unpinned", () => {
    // Rows selected by the phone's narrower queries carry no `value_pinned`.
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        share_count: 100,
        current_value: 9000,
        value_pinned: undefined,
      }),
      { "SWDA.AS": 112.5 },
    );
    expect(item.valuationSource).toBe("live");
  });
});

describe("needsShareCount", () => {
  it("asks for shares when an instrument has no quotable count", () => {
    const item = value(row({ instrument_symbol: "SWDA.AS" }));
    expect(item.needsShareCount).toBe(true);
  });

  it("stops asking once the market can be used", () => {
    const item = value(
      row({ instrument_symbol: "SWDA.AS", share_count: 100 }),
      { "SWDA.AS": 112.5 },
    );
    expect(item.needsShareCount).toBe(false);
  });

  /** A pinned position's figure *is* the answer, so shares are moot. */
  it("stops asking for a pinned position", () => {
    const item = value(
      row({
        instrument_symbol: "SWDA.AS",
        current_value: 9000,
        value_pinned: true,
      }),
    );
    expect(item.needsShareCount).toBe(false);
  });

  it("never asks a position with no instrument", () => {
    const item = value(row({ current_value: 9000 }));
    expect(item.needsShareCount).toBe(false);
  });
});

describe("investmentPositionSchema and the broker figure", () => {
  function parse(overrides: Record<string, unknown> = {}) {
    return investmentPositionSchema.safeParse({
      wallet: "cto",
      sourceType: "custom",
      name: "World tracker",
      initialBalance: "10000",
      ...overrides,
    });
  }

  /**
   * The bug this whole change exists to fix.
   *
   * Typing 0 into a field labelled "usually leave empty" means "I have no
   * override". Read literally it valued the holding at zero euros, and a real
   * position vanished from the dashboard.
   */
  it("reads 0 as no override rather than as nothing", () => {
    const parsed = parse({ currentValue: "0" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.currentValue).toBeNull();
  });

  it("reads an empty field the same way", () => {
    const parsed = parse({ currentValue: "" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.currentValue).toBeNull();
  });

  it("keeps a real figure", () => {
    const parsed = parse({ currentValue: "9000" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.currentValue).toBe(9000);
  });

  it("refuses a negative figure", () => {
    expect(parse({ currentValue: "-5" }).success).toBe(false);
  });

  it("reads a checked box as pinned", () => {
    const parsed = parse({ currentValue: "9000", valuePinned: "on" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.valuePinned).toBe(true);
  });

  it("reads an absent box as unpinned, so the market wins by default", () => {
    const parsed = parse({ currentValue: "9000" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.valuePinned).toBe(false);
  });

  it("drops a pin that has no figure to pin", () => {
    const parsed = parse({ currentValue: "0", valuePinned: "on" });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.currentValue).toBeNull();
    expect(parsed.data.valuePinned).toBe(false);
  });
});

describe("sortPositions", () => {
  const rows = [
    { name: "NVIDIA", totalInvested: 2000 },
    { name: "amundi msci world", totalInvested: 500 },
    { name: "Élan Europe", totalInvested: 900 },
    { name: "Bitcoin", totalInvested: 900 },
  ];

  it("orders by name, ignoring case and accents", () => {
    expect(sortPositions(rows, "name").map((row) => row.name)).toEqual([
      "amundi msci world",
      "Bitcoin",
      "Élan Europe",
      "NVIDIA",
    ]);
  });

  it("orders by what was put in, largest first", () => {
    expect(
      sortPositions(rows, "invested").map((row) => row.totalInvested),
    ).toEqual([2000, 900, 900, 500]);
  });

  it("settles an equal amount by name, so the order never wobbles", () => {
    expect(sortPositions(rows, "invested").map((row) => row.name)).toEqual([
      "NVIDIA",
      "Bitcoin",
      "Élan Europe",
      "amundi msci world",
    ]);
  });

  it("leaves the caller's own array alone", () => {
    const original = [...rows];
    sortPositions(rows, "name");
    expect(rows).toEqual(original);
  });
});

/**
 * « C'est passé » used to reach the ledger and never Placements: the typed
 * « Total versé » and shares stayed as typed whatever was bought after.
 * Purchases made after the day they were typed (`balance_as_of`) now add.
 */
describe("purchases after the figures were typed", () => {
  const PEA = "cat-pea";
  const BITSTACK = "cat-bitstack";
  const categories = [
    {
      id: PEA,
      name: "PEA",
      type: "investment",
      icon: null,
      counts_toward_summary: false,
    },
    {
      id: BITSTACK,
      name: "Bitstack",
      type: "investment",
      icon: null,
      counts_toward_summary: false,
    },
  ] as unknown as Category[];

  const dca = {
    id: "tpl-dca",
    category_id: PEA,
    pricing_type: "shares",
    share_count: 2,
    instrument_symbol: "CW8.PA",
    instrument_name: "MSCI World",
    categories: {
      name: "PEA",
      type: "investment",
      icon: null,
      counts_toward_summary: false,
    },
  } as unknown as RecurringTemplateWithCategory;

  function buy(
    occurredOn: string,
    amount: number,
    templateId: string | null = "tpl-dca",
    categoryId = PEA,
  ): TransactionWithCategory {
    return {
      id: `tx-${occurredOn}-${amount}`,
      occurred_on: occurredOn,
      amount,
      category_id: categoryId,
      recurring_template_id: templateId,
    } as unknown as TransactionWithCategory;
  }

  function build(
    rows: InvestmentPositionRow[],
    transactions: TransactionWithCategory[],
    quotes: Record<string, number>,
    history: Record<string, Record<string, number>> = {},
  ) {
    return buildInvestmentPortfolio(
      categories,
      transactions,
      rows,
      [dca],
      quotes,
      "fr",
      TODAY,
      history,
    ).columns.flatMap((column) => column.items);
  }

  const pea = row({
    id: "pos-pea",
    wallet: "pea",
    recurring_template_id: "tpl-dca",
    category_id: PEA,
    initial_balance: 5000,
    share_count: 10,
    instrument_symbol: "CW8.PA",
    balance_as_of: "2026-09-04",
  });

  it("adds what was bought after the day, not on or before it", () => {
    const [item] = build(
      [pea],
      [
        buy("2026-09-01", 1000),
        buy("2026-09-04", 1000),
        buy("2026-09-08", 1020),
      ],
      { "CW8.PA": 510 },
    );
    expect(item!.totalInvested).toBe(6020);
    expect(item!.shareCount).toBe(12);
    expect(item!.marketValue).toBe(6120);
  });

  it("counts nothing ahead of today, and nothing at all before 083", () => {
    const [ahead] = build([pea], [buy("2026-09-20", 1000)], { "CW8.PA": 510 });
    expect(ahead!.totalInvested).toBe(5000);
    const [before] = build(
      [{ ...pea, balance_as_of: null }],
      [buy("2026-09-08", 1020)],
      { "CW8.PA": 510 },
    );
    expect(before!.totalInvested).toBe(5000);
    expect(before!.shareCount).toBe(10);
  });

  it("carries a typed value forward by what was bought since", () => {
    const [item] = build(
      [{ ...pea, current_value: 5600, value_pinned: true }],
      [buy("2026-09-08", 1020)],
      {},
    );
    expect(item!.valuationSource).toBe("pinned");
    expect(item!.marketValue).toBe(6620);
    expect(item!.currentValue).toBe(6620);
  });

  it("gives a Bitstack debit to the one position of its wallet, its BTC from the month's close", () => {
    const bitstack = row({
      id: "pos-btc",
      wallet: "crypto",
      category_id: BITSTACK,
      initial_balance: 800,
      share_count: 0.01,
      instrument_symbol: "BTC-EUR",
      balance_as_of: "2026-09-04",
    });
    const [item] = build(
      [bitstack],
      [
        buy("2026-09-08", 20, null, BITSTACK),
        buy("2026-09-10", 20, null, BITSTACK),
      ],
      { "BTC-EUR": 100000 },
      { "BTC-EUR": { "2026-09": 80000 } },
    );
    expect(item!.totalInvested).toBe(840);
    expect(item!.shareCount).toBe(0.0105);
    expect(item!.marketValue).toBe(1050);
  });

  it("adds at cost what no price can turn into shares", () => {
    const bitstack = row({
      id: "pos-btc",
      wallet: "crypto",
      category_id: BITSTACK,
      initial_balance: 800,
      share_count: 0.01,
      instrument_symbol: "BTC-EUR",
      balance_as_of: "2026-09-04",
    });
    const [item] = build([bitstack], [buy("2026-09-08", 20, null, BITSTACK)], {
      "BTC-EUR": 100000,
    });
    expect(item!.shareCount).toBe(0.01);
    expect(item!.marketValue).toBe(1020);
  });

  it("guesses nothing between two lines of one wallet", () => {
    const other = row({
      id: "pos-other",
      wallet: "pea",
      category_id: PEA,
      initial_balance: 300,
      balance_as_of: "2026-09-04",
    });
    const items = build(
      [pea, other],
      [buy("2026-09-08", 50, null, PEA), buy("2026-09-08", 1020)],
      { "CW8.PA": 510 },
    );
    expect(items.find((item) => item.id === "pos-pea")!.totalInvested).toBe(
      6020,
    );
    expect(items.find((item) => item.id === "pos-other")!.totalInvested).toBe(
      300,
    );
  });

  it("ends the chart on the card's own total", () => {
    const [item] = build([pea], [buy("2026-09-08", 1020)], { "CW8.PA": 510 });
    expect(item!.chartPoints.at(-1)!.invested).toBe(6020);
  });
});

/**
 * Deleting a DCA used to delete the position it fed. It now stays, and what
 * it shows was partly worked out from the DCA: each case here is a position
 * read before its DCA goes, written down, and read again without it.
 */
describe("a position whose DCA goes", () => {
  const PEA = "cat-pea";
  const category = {
    id: PEA,
    name: "DCA PEA",
    type: "investment",
    icon: null,
    counts_toward_summary: false,
  } as unknown as Category;

  function dca(
    id: string,
    overrides: Partial<RecurringTemplateWithCategory> = {},
  ): RecurringTemplateWithCategory {
    return {
      id,
      category_id: PEA,
      pricing_type: "shares",
      share_count: 2,
      instrument_symbol: "CW8.PA",
      instrument_name: "MSCI World",
      categories: category,
      ...overrides,
    } as unknown as RecurringTemplateWithCategory;
  }

  function buy(
    occurredOn: string,
    templateId: string,
    amount = 1000,
  ): TransactionWithCategory {
    return {
      id: `${templateId}-${occurredOn}`,
      occurred_on: occurredOn,
      amount,
      category_id: PEA,
      recurring_template_id: templateId,
      investment_position_id: null,
    } as unknown as TransactionWithCategory;
  }

  const world = row({
    id: "world",
    wallet: "pea",
    recurring_template_id: "dca-world",
    category_id: PEA,
    initial_balance: 0,
    instrument_symbol: "CW8.PA",
    balance_as_of: "2026-06-01",
  });
  // A second position in the same category: nothing can be read from it.
  const europe = row({
    id: "europe",
    wallet: "pea",
    recurring_template_id: "dca-europe",
    category_id: PEA,
    initial_balance: 0,
    instrument_symbol: "MEUD.PA",
    balance_as_of: "2026-06-01",
  });
  const buys = ["2026-07-05", "2026-08-05", "2026-09-05"].flatMap((on) => [
    buy(on, "dca-world"),
    buy(on, "dca-europe"),
  ]);
  const quotes = { "CW8.PA": 510, "MEUD.PA": 200 };

  function read(
    rows: InvestmentPositionRow[],
    transactions: TransactionWithCategory[],
    templates: RecurringTemplateWithCategory[],
    history: Record<string, Record<string, number>> = {},
  ) {
    return buildInvestmentPortfolio(
      [category],
      transactions,
      rows,
      templates,
      quotes,
      "fr",
      TODAY,
      history,
    )
      .columns.flatMap((column) => column.items)
      .find((item) => item.id === "world")!;
  }

  /** Before and after its DCA is deleted, as the database leaves the rows. */
  function deleteDca(
    position: InvestmentPositionRow,
    template: RecurringTemplateWithCategory,
    history: Record<string, Record<string, number>> = {},
  ) {
    const rows = [position, europe];
    const templates = [template, dca("dca-europe")];
    const before = read(rows, buys, templates, history);
    const standing = standingPosition(position, {
      positions: rows,
      templates,
      transactions: buys,
      history: history["CW8.PA"],
      asOfDate: TODAY,
    });
    const figures = standing.figures!;
    const after = read(
      [
        {
          ...position,
          recurring_template_id: null,
          initial_balance: figures.initialBalance,
          share_count: figures.shareCount,
          current_value: figures.currentValue,
          instrument_symbol: standing.instrumentSymbol,
          category_id: standing.categoryId,
          balance_as_of: TODAY,
        },
        europe,
      ],
      buys.map((tx) =>
        tx.recurring_template_id === template.id
          ? {
              ...tx,
              recurring_template_id: null,
              investment_position_id: position.id,
            }
          : tx,
      ),
      [dca("dca-europe")],
      history,
    );
    return { standing, before, after };
  }

  function shown(item: InvestmentPositionItem) {
    return {
      invested: item.totalInvested,
      shares: item.shareCount,
      value: item.marketValue,
      typed: item.currentValue,
      source: item.valuationSource,
      fund: item.instrumentSymbol,
    };
  }

  it("keeps the money and the shares nobody ever typed", () => {
    const { before, after } = deleteDca(world, dca("dca-world"));
    expect(shown(before)).toMatchObject({
      invested: 3000,
      shares: 6,
      value: 3060,
    });
    expect(shown(after)).toEqual(shown(before));
  });

  it("keeps what was bought since the figures were typed", () => {
    const { before, after } = deleteDca(
      { ...world, initial_balance: 5000, share_count: 10 },
      dca("dca-world"),
    );
    expect(shown(before)).toMatchObject({ invested: 8000, shares: 16 });
    expect(shown(after)).toEqual(shown(before));
  });

  it("keeps a typed value, carried forward", () => {
    const { before, after } = deleteDca(
      { ...world, current_value: 5600, value_pinned: true },
      dca("dca-world"),
    );
    expect(shown(before)).toMatchObject({ value: 8600, source: "pinned" });
    expect(shown(after)).toEqual(shown(before));
  });

  it("keeps a fund only the DCA named", () => {
    const { before, after } = deleteDca(
      { ...world, instrument_symbol: null, category_id: null },
      dca("dca-world"),
    );
    expect(before.instrumentSymbol).toBe("CW8.PA");
    expect(shown(after)).toEqual(shown(before));
    expect(after.categoryId).toBe(PEA);
  });

  it("keeps the shares a fixed amount bought, once the closes are read", () => {
    const { standing, before, after } = deleteDca(
      { ...world, initial_balance: 5000, share_count: 10 },
      dca("dca-world", { pricing_type: "fixed", share_count: null }),
      { "CW8.PA": { "2026-07": 500, "2026-08": 500, "2026-09": 500 } },
    );
    expect(before.shareCount).toBe(16);
    expect(standing.unpriced).toBe(false);
    expect(shown(after)).toEqual(shown(before));
  });

  it("says when those shares have no price to be read from", () => {
    const standing = standingPosition(
      { ...world, initial_balance: 5000, share_count: 10 },
      {
        positions: [world, europe],
        templates: [
          dca("dca-world", { pricing_type: "fixed", share_count: null }),
        ],
        transactions: buys,
        asOfDate: TODAY,
      },
    );
    expect(standing.unpriced).toBe(true);
  });

  it("keeps the line of what was put in, month by month", () => {
    const { before, after } = deleteDca(world, dca("dca-world"));
    expect(after.chartPoints.map((point) => point.invested)).toEqual(
      before.chartPoints.map((point) => point.invested),
    );
  });

  it("holds nothing when nothing was ever bought or typed", () => {
    const standing = standingPosition(world, {
      positions: [world],
      templates: [dca("dca-world")],
      transactions: [buy("2026-10-05", "dca-world")],
      asOfDate: TODAY,
    });
    expect(standing.figures).toBeNull();
  });

  it("leaves this month to the new fund when the change reaches it", () => {
    const standing = standingPosition(world, {
      positions: [world, europe],
      templates: [dca("dca-world")],
      transactions: buys,
      asOfDate: "2026-08-31",
    });
    expect(standing.figures).toMatchObject({
      initialBalance: 2000,
      shareCount: 4,
    });
  });

  it("counts a DCA that changed fund by what it bought since", () => {
    const old = { ...world, id: "old", recurring_template_id: null };
    const transactions = buys.map((tx) =>
      tx.recurring_template_id === "dca-world" && tx.occurred_on < "2026-09-01"
        ? { ...tx, investment_position_id: "old" }
        : tx,
    );
    const item = read(
      [{ ...world, balance_as_of: "2026-08-31" }, old, europe],
      transactions,
      [dca("dca-world"), dca("dca-europe")],
    );
    expect(item.totalInvested).toBe(1000);
    expect(item.shareCount).toBe(2);
  });

  it("does not count an earlier DCA's buys at the new one's size", () => {
    // Taken over by a DCA of 5 shares, before anything new was bought.
    const item = read(
      [{ ...world, recurring_template_id: "dca-new" }],
      buys
        .filter((tx) => tx.recurring_template_id === "dca-world")
        .map((tx) => ({
          ...tx,
          recurring_template_id: null,
          investment_position_id: "world",
        })),
      [dca("dca-new", { share_count: 5 })],
    );
    expect(item.totalInvested).toBe(3000);
    expect(item.shareCount).toBeNull();
  });
});

describe("isAnotherFund", () => {
  const world = { symbol: "CW8.PA", name: "Amundi MSCI World" };

  it("is another symbol under another name", () => {
    expect(isAnotherFund(world, { symbol: "MEUD.PA", name: "Europe" })).toBe(
      true,
    );
  });

  it("is not a first fund, one taken off, or the same on another exchange", () => {
    expect(isAnotherFund({ symbol: null, name: null }, world)).toBe(false);
    expect(isAnotherFund(world, { symbol: null, name: null })).toBe(false);
    expect(isAnotherFund(world, { ...world, symbol: "cw8.pa " })).toBe(false);
    expect(
      isAnotherFund(world, { symbol: "CW8.MI", name: "amundi msci world" }),
    ).toBe(false);
  });
});

describe("positionToTakeOver", () => {
  const free = row({
    id: "free",
    wallet: "pea",
    category_id: "cat",
    name: "World",
    instrument_symbol: "CW8.PA",
  });
  const dca = {
    wallet: "pea" as const,
    categoryId: "cat",
    name: "World",
    instrumentSymbol: "CW8.PA",
  };

  it("is the one no DCA feeds that holds the fund, in that wallet", () => {
    expect(positionToTakeOver([free], dca)?.id).toBe("free");
    expect(positionToTakeOver([{ ...free, category_id: null }], dca)?.id).toBe(
      "free",
    );
    expect(
      positionToTakeOver([{ ...free, recurring_template_id: "x" }], dca),
    ).toBeNull();
    expect(positionToTakeOver([{ ...free, wallet: "cto" }], dca)).toBeNull();
    expect(
      positionToTakeOver([free], { ...dca, instrumentSymbol: "MEUD.PA" }),
    ).toBeNull();
  });

  it("prefers its own category, and guesses nothing between two", () => {
    const typed = { ...free, id: "typed", category_id: null };
    expect(positionToTakeOver([typed, free], dca)?.id).toBe("free");
    expect(positionToTakeOver([free, { ...free, id: "two" }], dca)).toBeNull();
  });

  it("takes a crypto position only from its own category", () => {
    const wallet = row({
      id: "ledger",
      wallet: "crypto",
      instrument_symbol: "BTC-EUR",
    });
    const bitstack = {
      wallet: "crypto" as const,
      categoryId: "bitstack",
      name: "Bitstack",
      instrumentSymbol: "BTC-EUR",
    };
    expect(positionToTakeOver([wallet], bitstack)).toBeNull();
    expect(
      positionToTakeOver([{ ...wallet, category_id: "bitstack" }], bitstack)
        ?.id,
    ).toBe("ledger");
  });

  it("goes by the name where no fund is named", () => {
    const unnamed = { ...free, instrument_symbol: null };
    const none = { ...dca, instrumentSymbol: null };
    expect(positionToTakeOver([unnamed], none)?.id).toBe("free");
    expect(positionToTakeOver([unnamed], { ...none, name: "x" })).toBeNull();
    expect(positionToTakeOver([free], none)).toBeNull();
  });
});

describe("positionReturnPct", () => {
  it("is the gain over what went in, to two decimals", () => {
    expect(
      positionReturnPct({
        totalInvested: 505.99,
        gainLoss: -97.78,
        valuationSource: "live",
      }),
    ).toBe(-19.32);
    expect(
      positionReturnPct({
        totalInvested: 898.03,
        gainLoss: 141,
        valuationSource: "manual",
      }),
    ).toBe(15.7);
  });

  it("says nothing for a holding valued at cost or with nothing in it", () => {
    expect(
      positionReturnPct({
        totalInvested: 100,
        gainLoss: 0,
        valuationSource: "cost-basis",
      }),
    ).toBeNull();
    expect(
      positionReturnPct({
        totalInvested: 0,
        gainLoss: 0,
        valuationSource: "live",
      }),
    ).toBeNull();
  });
});
