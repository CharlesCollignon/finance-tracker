import {
  plannedOccurrences,
  recurringOccurrenceKey,
  type PlannedOccurrence,
} from "@finance/core/apply-recurring";
import {
  ledgerAccounts,
  type LedgerAccounts,
} from "@finance/core/bank-accounts";
import { getCurrentMonth, todayIsoLocal } from "@finance/core/constants";
import type { Locale } from "@finance/core/i18n/locale";
import type {
  BankForecast,
  FulfilmentProposal,
} from "@finance/core/recurring-fulfilment";
import type {
  Category,
  RecurringTemplateWithCategory,
  TransactionWithCategory,
} from "@finance/core/types/database";

import {
  countSwallowedFeedItems,
  getBankAccounts,
  getBankForecast,
  getCategories,
  getConfirmedTransactionIds,
  getFulfilledKeys,
  getFulfilmentProposals,
  getPendingFeedItems,
  getRecurringTemplates,
  getSkippedOccurrences,
  getTransactionAccounts,
  getTransactions,
  hasBankFeed,
  hasFeedLines,
  type PendingFeedRow,
  type SkippedOccurrence,
} from "@/lib/queries";

/** The data areas a month of the Journal is drawn from. */
export const JOURNAL_READS = [
  "transactions",
  "templates",
  "categories",
  "bank",
] as const;

/**
 * One month of the Journal, and the review waiting behind it: what the page
 * « Mois » lists in its sheet, and what the Journal's own screen filters.
 */
export interface JournalMonth {
  year: number;
  month: number;
  transactions: TransactionWithCategory[];
  categories: Category[];
  skipped: SkippedOccurrence[];
  templates: RecurringTemplateWithCategory[];
  inbox: PendingFeedRow[];
  confirmed: Set<string>;
  fulfilled: Set<string>;
  proposals: FulfilmentProposal[];
  swallowed: number;
  bank: BankForecast | null;
  accounts: LedgerAccounts | null;
  feedShown: boolean;
}

export async function readJournalMonth(
  ownerId: string,
  year: number,
  month: number,
  locale: Locale,
): Promise<JournalMonth> {
  const [
    transactions,
    categories,
    skipped,
    templates,
    inbox,
    confirmed,
    fulfilled,
    swallowed,
    bankFed,
    feedShown,
  ] = await Promise.all([
    getTransactions(ownerId, year, month),
    getCategories(ownerId),
    getSkippedOccurrences(ownerId, year, month),
    // For "left at month end": what the rest of the month still owes.
    getRecurringTemplates(ownerId),
    // Not scoped to the month on screen. The inbox is a queue of
    // decisions, not a view of a month: a coffee from the 29th of last
    // month needs a category whichever month you happen to be reading.
    getPendingFeedItems(ownerId, locale),
    // Which rows settle a charge. Needs nothing else the batch fetches,
    // so it rides along rather than costing a second hop.
    getConfirmedTransactionIds(ownerId),
    // Occurrences another row already stands for, which are therefore
    // not planned: the salary the bank delivered is not still to come.
    getFulfilledKeys(ownerId),
    // Rows an old sync merged away without asking, offered back above
    // the review as on the web. A count; nothing without a bank.
    countSwallowedFeedItems(ownerId),
    // With a bank, it is the bank bringing a charge that ends its
    // planned row, not its day.
    hasBankFeed(ownerId),
    // A statement's lines mark their account as the bank's do.
    hasFeedLines(ownerId),
  ]);
  // Asked after the batch, because it needs the templates and categories
  // the batch fetched. Only the proposals Le point asks about, whichever
  // month is shown: a row marked « À confirmer » is one that can be
  // confirmed there.
  const now = getCurrentMonth();
  const [proposals, bank, accounts] = await Promise.all([
    getFulfilmentProposals(
      ownerId,
      templates,
      categories,
      now.year,
      now.month,
    ),
    getBankForecast(ownerId, templates, bankFed, todayIsoLocal()),
    // With several current accounts, which one each row came from.
    feedShown
      ? Promise.all([
          getBankAccounts(ownerId),
          getTransactionAccounts(
            ownerId,
            transactions.map((tx) => tx.id),
          ),
        ]).then(([known, of]) => ledgerAccounts(known, of))
      : null,
  ]);
  return {
    year,
    month,
    transactions,
    categories,
    skipped,
    templates,
    inbox,
    confirmed,
    fulfilled,
    proposals,
    swallowed,
    bank,
    accounts,
    feedShown,
  };
}

/**
 * What the month's charges still have to bring, drawn from the templates.
 *
 * Every occurrence dated after today that is not written, skipped or
 * fulfilled by another row. Nothing here is stored, which is why a future
 * month shows its charges and why editing a charge changes all of them at
 * once. Each becomes a transaction on its day.
 */
export function plannedIn(journal: JournalMonth): PlannedOccurrence[] {
  const written = new Set(
    journal.transactions.flatMap((tx) =>
      tx.recurring_template_id
        ? [recurringOccurrenceKey(tx.recurring_template_id, tx.occurred_on)]
        : [],
    ),
  );
  const notPlanned = new Set([
    ...journal.skipped.map((entry) =>
      recurringOccurrenceKey(entry.templateId, entry.occurredOn),
    ),
    ...journal.fulfilled,
  ]);
  return plannedOccurrences(
    journal.templates,
    written,
    journal.year,
    journal.month,
    notPlanned,
    todayIsoLocal(),
    journal.bank,
  );
}

/** The categories used most recently, newest first: the pickers' order. */
export function recentCategories(
  transactions: readonly TransactionWithCategory[],
): string[] {
  const seen: string[] = [];
  // transactions arrive newest-first from the query
  for (const tx of transactions) {
    if (!seen.includes(tx.category_id)) {
      seen.push(tx.category_id);
    }
  }
  return seen;
}
