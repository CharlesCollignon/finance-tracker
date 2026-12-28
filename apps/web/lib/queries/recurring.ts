import "server-only";
import { isFlagOn } from "@finance/core/flags";
import type { PropertyChoice } from "@finance/core/rental";
import type {
  Category,
  RecurringTemplateWithCategory,
} from "@finance/core/types/database";
import { getFlags } from "@/lib/flags";
import { getDebitedWalletCategories, hasBankFeed } from "@/lib/queries/bank";
import { getCategories } from "@/lib/queries/categories";
import {
  getRecordedThisMonth,
  getRecurringTemplates,
} from "@/lib/queries/finance";
import { getPropertyNames } from "@/lib/queries/properties";

/**
 * The recurring entries and what editing one needs: what « Demain » lists in
 * its sheet, and Récurrents' own page.
 */
export interface RecurringData {
  templates: RecurringTemplateWithCategory[];
  categories: Category[];
  /** What editing a charge asks about: the days it is already recorded on
   * this month, by template. */
  recorded: Record<string, string[]>;
  /** What a charge can belong to, for an account that keeps properties. */
  properties: PropertyChoice[];
  /** The categories of the wallets the bank debits from the account. */
  debited: string[];
}

export async function readRecurring(ownerId: string): Promise<RecurringData> {
  const [templates, categories, recorded, properties, debited] =
    await Promise.all([
      getRecurringTemplates(ownerId),
      getCategories(ownerId),
      getRecordedThisMonth(ownerId),
      getFlags().then((flags) =>
        isFlagOn(flags, "property.track") ? getPropertyNames(ownerId) : [],
      ),
      // Only a bank can have debited a wallet from the account.
      hasBankFeed(ownerId).then((fed) =>
        fed ? getDebitedWalletCategories(ownerId) : [],
      ),
    ]);
  return { templates, categories, recorded, properties, debited };
}
