import { todayIsoLocal } from "@finance/core/constants";
import type { RecurringProposal } from "@finance/core/recurring-detection";
import type { PropertyChoice } from "@finance/core/rental";
import type {
  Category,
  RecurringTemplateWithCategory,
} from "@finance/core/types/database";

import { getPropertyNames } from "@/lib/properties";
import {
  getCategories,
  getDebitedWalletCategories,
  getRecordedChargeDates,
  getRecurringProposals,
  getRecurringTemplates,
  hasBankFeed,
  hasFeedLines,
} from "@/lib/queries";

/** The data areas Récurrents is drawn from. */
export const RECURRING_READS = [
  "templates",
  "categories",
  "transactions",
  "properties",
  "bank",
] as const;

/**
 * The recurring entries and what editing one needs: what the page « Demain »
 * lists in its sheet, and Récurrents' own screen.
 */
export interface RecurringData {
  templates: RecurringTemplateWithCategory[];
  categories: Category[];
  /** The dates each has already been written on this month. */
  recorded: Map<string, string[]>;
  properties: PropertyChoice[];
  proposals: RecurringProposal[];
  /** The wallets the bank debits. */
  debited: Set<string>;
}

export async function readRecurring(
  ownerId: string,
  showProperty: boolean,
): Promise<RecurringData> {
  const [templates, categories, recorded, properties, bankFed, feedShown] =
    await Promise.all([
      getRecurringTemplates(ownerId),
      getCategories(ownerId),
      // Which charges have already been recorded this month, so saving
      // an edit can ask whether those rows change too.
      getRecordedChargeDates(ownerId),
      // What a charge can belong to, for an account that keeps
      // properties.
      showProperty ? getPropertyNames(ownerId) : Promise.resolve([]),
      hasBankFeed(ownerId),
      // Any line at all, a statement's as much as the bank's.
      hasFeedLines(ownerId),
    ]);
  // Only worth asking where there are lines to read it out of — the
  // bank's or a statement's — as on the web. Without any, the
  // transactions are the user's own typing, and they already know what
  // repeats. Only a bank can have debited a wallet from the account.
  const [proposals, debited] = await Promise.all([
    feedShown
      ? getRecurringProposals(ownerId, todayIsoLocal())
      : Promise.resolve([] as RecurringProposal[]),
    bankFed
      ? getDebitedWalletCategories(ownerId)
      : Promise.resolve(new Set<string>()),
  ]);
  return { templates, categories, recorded, properties, proposals, debited };
}
