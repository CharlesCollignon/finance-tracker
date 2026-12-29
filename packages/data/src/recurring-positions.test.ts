import { beforeEach, describe, expect, it, vi } from "vitest";

import type { InvestmentPositionRow } from "@finance/core/investment-positions";
import type {
  RecurringTemplateWithCategory,
  TransactionWithCategory,
} from "@finance/core/types/database";

import type { Db } from "./client";
import { getInvestmentTransactions } from "./history";
import { getInvestmentPositions } from "./positions";
import { letPositionStandAlone } from "./recurring-positions";
import { getRecurringTemplates } from "./templates";

vi.mock("./history", () => ({ getInvestmentTransactions: vi.fn() }));
vi.mock("./positions", () => ({ getInvestmentPositions: vi.fn() }));
vi.mock("./templates", () => ({ getRecurringTemplates: vi.fn() }));

const line = {
  id: "line",
  wallet: "pea",
  recurring_template_id: "dca",
  name: "World",
  category_id: "cat",
  initial_balance: 1000,
  current_value: null,
  share_count: 10,
  instrument_symbol: "CW8.PA",
  instrument_name: "MSCI World",
  ongoing_charge: null,
  balance_as_of: "2026-10-01",
} as InvestmentPositionRow;

const dca = {
  id: "dca",
  category_id: "cat",
  pricing_type: "shares",
  share_count: 2,
  instrument_symbol: "CW8.PA",
  instrument_name: "MSCI World",
} as unknown as RecurringTemplateWithCategory;
/** The same, of a fixed amount: its shares need the month's close. */
const fixed = {
  ...dca,
  pricing_type: "fixed",
  share_count: null,
} as unknown as RecurringTemplateWithCategory;

const bought = {
  id: "tx",
  occurred_on: "2026-11-05",
  amount: 200,
  category_id: "cat",
  recurring_template_id: "dca",
} as unknown as TransactionWithCategory;

/** A client that answers each table's update as asked, and keeps them. */
function fakeDb(errors: { transactions?: object; positions?: object } = {}) {
  const writes: { table: string; values: Record<string, unknown> }[] = [];
  const db = {
    from: (table: string) => ({
      update: (values: Record<string, unknown>) => {
        writes.push({ table, values });
        const answer = {
          error:
            (table === "transactions"
              ? errors.transactions
              : errors.positions) ?? null,
        };
        const chain = Object.assign(Promise.resolve(answer), {
          eq: () => chain,
          lte: () => chain,
          is: () => chain,
        });
        return chain;
      },
    }),
  };
  return { db: db as unknown as Db, writes };
}

const NOT_MIGRATED = { code: "PGRST204", message: "no such column" };
const noCloses = async () => ({});
const deleted = {
  upTo: "2026-12-29",
  dcaStays: false,
  readCloses: noCloses,
};

beforeEach(() => {
  vi.mocked(getInvestmentPositions).mockResolvedValue([line]);
  vi.mocked(getRecurringTemplates).mockResolvedValue([dca]);
  vi.mocked(getInvestmentTransactions).mockResolvedValue([bought]);
});

describe("letPositionStandAlone", () => {
  it("marks the purchases, then writes the figures down", async () => {
    const { db, writes } = fakeDb();
    await expect(
      letPositionStandAlone(db, "u", "dca", deleted),
    ).resolves.toEqual({ position: "stands", id: "line" });
    expect(writes.map((write) => write.table)).toEqual([
      "transactions",
      "investment_positions",
    ]);
    expect(writes[1]!.values).toMatchObject({
      initial_balance: 1200,
      share_count: 12,
      instrument_symbol: "CW8.PA",
    });
    // The database clears it when the DCA goes; until then it is still true.
    expect(writes[1]!.values).not.toHaveProperty("recurring_template_id");
  });

  it("lets go of a DCA that goes on with another fund", async () => {
    const { db, writes } = fakeDb();
    await letPositionStandAlone(db, "u", "dca", { ...deleted, dcaStays: true });
    expect(writes[1]!.values).toMatchObject({ recurring_template_id: null });
  });

  it("writes nothing for a DCA with no position, or one holding nothing", async () => {
    const { db, writes } = fakeDb();
    await expect(
      letPositionStandAlone(db, "u", "other", deleted),
    ).resolves.toEqual({ position: "none" });

    vi.mocked(getInvestmentPositions).mockResolvedValue([
      { ...line, initial_balance: 0, share_count: null },
    ]);
    vi.mocked(getInvestmentTransactions).mockResolvedValue([]);
    await expect(
      letPositionStandAlone(db, "u", "dca", deleted),
    ).resolves.toEqual({ position: "empty", id: "line" });
    expect(writes).toEqual([]);
  });

  it("keeps the figures before migration 090, and leaves a fund change be", async () => {
    const gone = fakeDb({ transactions: NOT_MIGRATED });
    await expect(
      letPositionStandAlone(gone.db, "u", "dca", deleted),
    ).resolves.toEqual({ position: "stands", id: "line" });
    expect(gone.writes[1]!.values).toMatchObject({ share_count: 12 });

    const changed = fakeDb({ transactions: NOT_MIGRATED });
    await expect(
      letPositionStandAlone(changed.db, "u", "dca", {
        ...deleted,
        dcaStays: true,
      }),
    ).resolves.toEqual({ position: "unsupported" });
    expect(changed.writes.map((write) => write.table)).toEqual([
      "transactions",
    ]);
  });

  it("leaves the figures alone while the market is away, the mark counting for them", async () => {
    vi.mocked(getRecurringTemplates).mockResolvedValue([fixed]);
    const { db, writes } = fakeDb();
    await expect(
      letPositionStandAlone(db, "u", "dca", deleted),
    ).resolves.toEqual({ position: "stands", id: "line" });
    expect(writes[1]!.values).not.toHaveProperty("initial_balance");

    const priced = fakeDb();
    await letPositionStandAlone(priced.db, "u", "dca", {
      ...deleted,
      readCloses: async () => ({ "CW8.PA": { "2026-11": 80 } }),
    });
    expect(priced.writes[1]!.values).toMatchObject({
      initial_balance: 1200,
      share_count: 12.5,
    });
  });

  it("stops rather than lose what is held", async () => {
    vi.mocked(getRecurringTemplates).mockResolvedValue([fixed]);
    const unpriced = fakeDb({ transactions: NOT_MIGRATED });
    await expect(
      letPositionStandAlone(unpriced.db, "u", "dca", deleted),
    ).resolves.toEqual({ error: "actions.couldNotPrice" });
    expect(unpriced.writes).toHaveLength(1);

    const refused = fakeDb({ transactions: { message: "Failed to fetch" } });
    await expect(
      letPositionStandAlone(refused.db, "u", "dca", deleted),
    ).resolves.toEqual({ error: "errors.offline" });

    vi.mocked(getInvestmentPositions).mockRejectedValue({
      message: "Failed to fetch",
    });
    await expect(
      letPositionStandAlone(fakeDb().db, "u", "dca", deleted),
    ).resolves.toEqual({ error: "errors.offline" });
  });
});
