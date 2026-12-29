import { describe, expect, it } from "vitest";
import type { InvestmentEvent } from "./investment-events";
import type { InvestmentPositionItem } from "./investment-positions";
import { propertyPosition, type MarketContext } from "./property";
import type { Property, PropertyLoan } from "./types/database";
import {
  pastHoldings,
  wealthHistory,
  type PastHolding,
  type PastHome,
} from "./wealth-history";

const TODAY = "2026-12-28";

function holding(overrides: Partial<PastHolding> = {}): PastHolding {
  return {
    marketValue: 1200,
    invested: 1000,
    since: "2026-09-10",
    closes: undefined,
    trades: [],
    ...overrides,
  };
}

function history(input: Partial<Parameters<typeof wealthHistory>[0]>) {
  return wealthHistory({
    today: TODAY,
    savings: [],
    homes: [],
    holdings: [],
    ...input,
  });
}

function home(overrides: Partial<Property> = {}, loans: PropertyLoan[] = []) {
  const property = {
    id: "home",
    kind: "apartment",
    living_area: 50,
    purchase_price: 200_000,
    purchased_on: "2024-01-15",
    notary_fees: 15_000,
    agency_fees: 0,
    works: 0,
    ownership_share: 1,
    value_pinned: null,
    value_pinned_on: null,
    ...overrides,
  } as Property;
  const market: MarketContext = {
    reading: null,
    purchaseCarry: {
      series: "s",
      from: "2024-Q1",
      to: "2026-Q3",
      factor: 1.1,
    },
    purchasePath: [
      { quarter: "2024-Q1", factor: 1 },
      { quarter: "2024-Q2", factor: 0.95 },
      { quarter: "2026-Q3", factor: 1.1 },
    ],
  };
  return {
    property,
    loans,
    market,
    position: propertyPosition(property, loans, TODAY, market),
  } satisfies PastHome;
}

const LOAN = {
  kind: "amortising",
  principal: 150_000,
  annual_rate: 0.03,
  months: 240,
  first_payment_on: "2024-02-05",
  insurance_monthly: 0,
  insurance_rate: null,
  deferral_months: 0,
  deferral_kind: "none",
  known_outstanding: null,
  known_outstanding_on: null,
  known_keeps: null,
  borrower_share: 1,
} as unknown as PropertyLoan;

describe("wealthHistory", () => {
  it("has nothing to draw without a dated fact, or with today's alone", () => {
    expect(history({})).toEqual([]);
    expect(
      history({
        savings: [{ balance: 500, since: TODAY, movements: [] }],
      }),
    ).toEqual([]);
  });

  it("takes a savings account back by what went in since", () => {
    const points = history({
      savings: [
        {
          balance: 1000,
          since: "2026-11-02",
          movements: [
            { on: "2026-10-05", amount: 200 },
            { on: "2026-11-05", amount: 200 },
            { on: "2026-12-05", amount: -50 },
          ],
        },
      ],
    });
    expect(points.map((point) => [point.on, point.savings])).toEqual([
      ["2026-10-31", 850],
      ["2026-11-30", 1050],
      [TODAY, 1000],
    ]);
  });

  it("values the shares held then at that month's close", () => {
    const points = history({
      holdings: [
        holding({
          marketValue: 1200, // 12 shares at 100
          closes: {
            "2026-09": 50,
            "2026-10": 80,
            "2026-11": 90,
            "2026-12": 100,
          },
          trades: [
            { on: "2026-10-12", amount: 160, shares: null }, // 2 at 80
            { on: "2026-11-12", amount: 270, shares: 3 },
          ],
        }),
      ],
    });
    expect(points.map((point) => point.investments)).toEqual([
      350, // 7 at 50
      720, // 9 at 80
      1080, // 12 at 90
      1200,
    ]);
  });

  it("follows what was put in when there is no price to read", () => {
    const points = history({
      holdings: [
        holding({ trades: [{ on: "2026-11-12", amount: 250, shares: null }] }),
      ],
    });
    expect(points.map((point) => point.investments)).toEqual([
      900, 900, 1200, 1200,
    ]);
  });

  it("takes a home from its price to its estimate, less what is owed", () => {
    const one = home({}, [LOAN]);
    const points = history({ homes: [one] });
    expect(points[0]!.on).toBe("2024-01-31");
    // Bought two weeks before: the price, near enough, less the whole loan.
    expect(points[0]!.property).toBeGreaterThan(45_000);
    expect(points[0]!.property).toBeLessThan(51_000);
    expect(points.at(-1)!.property).toBe(one.position.netValue);
    // The month before ends close to today: no step at the end of the line.
    const before = points.at(-2)!.property!;
    expect(Math.abs(points.at(-1)!.property! - before)).toBeLessThan(2_000);
  });

  it("meets an estimate that is not the index's without a step", () => {
    const one = home({
      value_pinned: 260_000,
      value_pinned_on: "2026-11-01",
    });
    const points = history({ homes: [one] });
    expect(points.at(-1)!.property).toBe(260_000);
    expect(points.at(-2)!.property).toBeGreaterThan(255_000);
  });

  it("does not say a part was nothing before it is known", () => {
    const points = history({
      homes: [home()],
      savings: [{ balance: 3000, since: "2026-10-01", movements: [] }],
    });
    expect(points[0]).toMatchObject({ savings: null, investments: null });
    expect(points[0]!.total).toBe(points[0]!.property);
    expect(points.at(-1)).toMatchObject({ savings: 3000, investments: null });
    expect(points.at(-1)!.total).toBe(points.at(-1)!.property! + 3000);
  });
});

describe("pastHoldings", () => {
  const item = {
    id: "p",
    walletId: "pea",
    recurringTemplateId: "dca",
    categoryId: "cat",
    name: "World",
    instrumentName: "Amundi MSCI World",
    instrumentSymbol: "CW8.PA",
    isin: "LU1681043599",
    marketValue: 100,
    totalInvested: 90,
  } as InvestmentPositionItem;
  const buy = (
    occurredOn: string,
    overrides: Partial<InvestmentEvent> = {},
  ): InvestmentEvent => ({
    id: occurredOn,
    wallet: "pea",
    kind: "buy",
    occurredOn,
    instrumentName: null,
    instrumentSymbol: null,
    isin: "LU1681043599",
    quantity: 2,
    amount: 20,
    note: null,
    source: "file",
    ...overrides,
  });
  const purchase = (
    occurred_on: string,
    recurring_template_id: string | null = "dca",
  ) => ({ occurred_on, amount: 10, recurring_template_id, category_id: "cat" });
  const read = (
    items: InvestmentPositionItem[],
    purchases: (ReturnType<typeof purchase> & {
      investment_position_id?: string;
    })[],
    events: InvestmentEvent[] = [],
  ) =>
    pastHoldings({ items, purchases, events, since: new Map(), closes: {} })[0]!
      .trades;

  it("reads its DCA's buys, and its category's when it alone is in it", () => {
    const rows = [purchase("2026-01-05"), purchase("2026-02-05", null)];
    expect(read([item], rows)).toHaveLength(2);
    expect(read([item, { ...item, id: "q" }], rows)).toHaveLength(1);
  });

  it("still tells its buys apart once their DCA is gone", () => {
    const alone = { ...item, recurringTemplateId: null };
    const other = { ...item, id: "q", recurringTemplateId: "other" };
    const mark = (id: string) => ({
      ...purchase("2026-01-05", null),
      investment_position_id: id,
    });
    expect(read([alone, other], [mark("p")])).toHaveLength(1);
    expect(read([alone, other], [mark("q")])).toHaveLength(0);
    // The mark outranks a DCA that has gone to another fund since.
    expect(
      read(
        [item, other],
        [{ ...purchase("2026-01-05"), investment_position_id: "q" }],
      ),
    ).toHaveLength(0);
  });

  it("counts a buy once when the broker's export has it too", () => {
    const trades = read(
      [item],
      ["2026-01-05", "2026-02-05", "2026-03-05", "2026-04-05"].map((on) =>
        purchase(on),
      ),
      [buy("2026-02-06"), buy("2026-03-06")],
    );
    expect(trades.map((trade) => trade.on).sort()).toEqual([
      "2026-01-05",
      "2026-02-06",
      "2026-03-06",
      "2026-04-05",
    ]);
  });

  it("takes a sell's shares away, and leaves another wallet's alone", () => {
    const trades = read(
      [item],
      [],
      [
        buy("2026-05-01", { kind: "sell", quantity: 1, amount: 12 }),
        buy("2026-05-02", { wallet: "cto" }),
      ],
    );
    expect(trades).toEqual([{ on: "2026-05-01", amount: -12, shares: -1 }]);
  });
});
