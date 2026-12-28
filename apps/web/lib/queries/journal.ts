import "server-only";
import {
  plannedOccurrences,
  recurringOccurrenceKey,
  type PlannedOccurrence,
} from "@finance/core/apply-recurring";
import {
  ledgerAccounts,
  type LedgerAccounts,
} from "@finance/core/bank-accounts";
import {
  groupPendingFeed,
  type FeedGroup,
} from "@finance/core/bank-inbox-groups";
import { getCurrentMonth, todayIsoLocal } from "@finance/core/constants";
import type {
  Category,
  TransactionWithCategory,
} from "@finance/core/types/database";
import { getLocale } from "@/lib/locale";
import {
  countFeedItems,
  countSwallowedFeedItems,
  getBankMerchantIndex,
  getDecidedFeedItems,
  getPendingFeedItems,
  getTransactionAccounts,
  hasBankFeed,
  hasFeedLines,
  type DecidedFeedRow,
  type PendingFeedRow,
} from "@/lib/queries/bank";
import { getBankAccounts } from "@/lib/queries/bank-balance";
import { getCategories } from "@/lib/queries/categories";
import {
  getRecurringSkipKeys,
  getRecurringTemplates,
  getTransactions,
} from "@/lib/queries/finance";
import {
  getBankForecast,
  getConfirmedTransactionIds,
  getFulfilledKeys,
  getFulfilmentProposals,
} from "@/lib/queries/fulfilment";

/** The review waiting behind the Journal: what a bank or a statement brought. */
export interface JournalInbox {
  items: PendingFeedRow[];
  groups: FeedGroup<PendingFeedRow>[];
  decided: DecidedFeedRow[];
  /** Rows an old sync merged away without asking, offered back. */
  swallowed: number;
  /** Whether to offer a longer history: from the bank alone, and only until
   * a statement's worth of rows says the first import has been done. */
  showBackfill: boolean;
}

/**
 * One month of the Journal, and the review waiting behind it: what « Mois »
 * lists in its sheet, and what the Journal's own list filters.
 */
export interface JournalMonth {
  year: number;
  month: number;
  transactions: TransactionWithCategory[];
  /** What the month's charges still have to bring; never stored. */
  planned: PlannedOccurrence[];
  categories: Category[];
  confirmedTransactionIds: string[];
  proposedTransactionIds: string[];
  /** With several current accounts, which one each row came from. */
  bankAccounts: LedgerAccounts | null;
  /** Null without a bank or a statement to bring anything. */
  inbox: JournalInbox | null;
  /** Whether a bank feeds this ledger, or did and left its rows. */
  bankFed: boolean;
}

export async function readJournalMonth(
  ownerId: string,
  year: number,
  month: number,
): Promise<JournalMonth> {
  const [
    transactions,
    categories,
    templates,
    skippedKeys,
    confirmed,
    fulfilledKeys,
    bankFed,
    feedShown,
    locale,
  ] = await Promise.all([
    getTransactions(ownerId, year, month),
    getCategories(ownerId),
    getRecurringTemplates(ownerId),
    getRecurringSkipKeys(ownerId, year, month),
    // Which rows settle a recurring charge. Needs nothing else this batch
    // fetches, so it rides along rather than costing a second round trip.
    getConfirmedTransactionIds(ownerId),
    getFulfilledKeys(ownerId),
    // Per user rather than per deployment now that anyone can connect — and
    // still true after a disconnect that kept the rows, whose decisions can
    // still be taken back.
    hasBankFeed(ownerId),
    // Lines a statement brought wait in the same inbox as the bank's.
    hasFeedLines(ownerId),
    getLocale(),
  ]);

  // The second and last stage: what needs the first. The bank's rows are
  // only queried for someone whose ledger a feed has filled, so this costs
  // nothing extra for anyone else.
  const today = todayIsoLocal();
  const now = getCurrentMonth();
  const [proposals, feed, forecast, accounts] = await Promise.all([
    // The ones « Mois » asks about, whichever month is shown: a row marked
    // « À confirmer » is one that can be confirmed there.
    getFulfilmentProposals(ownerId, templates, categories, now.year, now.month),
    feedShown
      ? Promise.all([
          getPendingFeedItems(ownerId, locale),
          countSwallowedFeedItems(ownerId),
          countFeedItems(ownerId),
          getDecidedFeedItems(ownerId),
          getBankMerchantIndex(ownerId),
        ])
      : null,
    getBankForecast(ownerId, templates, bankFed, today),
    feedShown
      ? Promise.all([
          getBankAccounts(ownerId),
          getTransactionAccounts(
            ownerId,
            transactions.map((tx) => tx.id),
          ),
        ])
      : null,
  ]);

  // The rows a future month shows, and the rest of this one. An occurrence
  // already written, skipped, or fulfilled by another row is not planned;
  // with a bank, one it has not brought yet still is.
  const planned = plannedOccurrences(
    templates,
    new Set(
      transactions.flatMap((tx) =>
        tx.recurring_template_id
          ? [recurringOccurrenceKey(tx.recurring_template_id, tx.occurred_on)]
          : [],
      ),
    ),
    year,
    month,
    new Set([...skippedKeys, ...fulfilledKeys]),
    today,
    forecast,
  );

  let inbox: JournalInbox | null = null;
  if (feed) {
    const [items, swallowed, feedSize, decided, bankMerchants] = feed;
    inbox = {
      items,
      // One answer per shop rather than per row: grouped by the key the
      // matcher files on, the person's own history suggesting the category.
      groups: groupPendingFeed(items, { bankMerchants, categories }),
      decided,
      swallowed,
      showBackfill: bankFed && feedSize < 400,
    };
  }

  return {
    year,
    month,
    transactions,
    planned,
    categories,
    confirmedTransactionIds: [...confirmed],
    proposedTransactionIds: proposals.map((proposal) => proposal.transactionId),
    bankAccounts: accounts ? ledgerAccounts(...accounts) : null,
    inbox,
    bankFed,
  };
}
