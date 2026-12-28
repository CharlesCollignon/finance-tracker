import { cashDateOf } from "@finance/core/cash-date";
import type {
  InvestmentPortfolioSummary,
  InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { fetchMonthlyClosesBySymbolInEur } from "@finance/core/market/fx";
import { allRows } from "@finance/core/paging";
import { propertyPosition } from "@finance/core/property";
import {
  pastHoldings,
  wealthHistory,
  type PastHolding,
  type PastSavings,
  type WealthPoint,
} from "@finance/core/wealth-history";

import type { Db } from "./client";
import { getInvestmentTransactions } from "./history";
import { readInvestmentEvents } from "./investment-events";
import { getInvestmentPositions } from "./positions";
import type { PropertyRead } from "./properties";
import type { SavingsAccountRead } from "./savings-accounts";

type ReadCloses = typeof fetchMonthlyClosesBySymbolInEur;

/**
 * What the wealth's history is rebuilt from, for both apps: the page's own
 * figures, given, and what it does not read — every savings movement, every
 * purchase, what happened inside the wallets, and each holding's monthly
 * closes. The arithmetic is `@finance/core/wealth-history`'s.
 */
export async function readWealthHistory(
  db: Db,
  userId: string,
  {
    today,
    portfolio,
    savings,
    homes,
    readCloses = fetchMonthlyClosesBySymbolInEur,
  }: {
    today: string;
    /** Null where the wallets are not this owner's to count. */
    portfolio: InvestmentPortfolioSummary | null;
    savings: readonly SavingsAccountRead[];
    homes: readonly PropertyRead[];
    /** Where the monthly closes come from: the web's go through its cache. */
    readCloses?: ReadCloses;
  },
): Promise<WealthPoint[]> {
  const items = (portfolio?.columns ?? []).flatMap((column) => column.items);
  const [accounts, holdings] = await Promise.all([
    readPastSavings(db, userId, savings),
    readPastHoldings(db, userId, items, readCloses),
  ]);
  return wealthHistory({
    today,
    savings: accounts,
    holdings,
    homes: homes.map(({ property, loans, market }) => ({
      property,
      loans,
      market,
      position: propertyPosition(property, loans, today, market),
    })),
  });
}

async function readPastSavings(
  db: Db,
  userId: string,
  savings: readonly SavingsAccountRead[],
): Promise<PastSavings[]> {
  const categoryIds = savings.flatMap(({ account }) =>
    account.category_id ? [account.category_id] : [],
  );
  const rows =
    categoryIds.length === 0
      ? []
      : await allRows((from, to) =>
          db
            .from("transactions")
            .select("category_id, occurred_on, cash_on, amount")
            .eq("user_id", userId)
            .in("category_id", categoryIds)
            .order("occurred_on")
            .order("id")
            .range(from, to),
        );
  return savings.map(({ account, balance }) => ({
    balance: balance.balance,
    since:
      account.created_at.slice(0, 10) < account.balance_on
        ? account.created_at.slice(0, 10)
        : account.balance_on,
    movements: rows
      .filter((row) => row.category_id === account.category_id)
      .map((row) => ({ on: cashDateOf(row), amount: Number(row.amount) })),
  }));
}

async function readPastHoldings(
  db: Db,
  userId: string,
  items: readonly InvestmentPositionItem[],
  readCloses: ReadCloses,
): Promise<PastHolding[]> {
  if (items.length === 0) {
    return [];
  }
  const [purchases, events, rows, closes] = await Promise.all([
    getInvestmentTransactions(db, userId),
    readInvestmentEvents(db, userId),
    getInvestmentPositions(db, userId),
    readCloses(items.flatMap((item) => item.instrumentSymbol ?? [])),
  ]);
  return pastHoldings({
    items,
    purchases,
    events,
    closes,
    since: new Map(
      rows.flatMap((row): [string, string][] =>
        row.balance_as_of ? [[row.id, row.balance_as_of]] : [],
      ),
    ),
  });
}
