import {
  displayNameForRecurringTemplate,
  positionToTakeOver,
  standingPosition,
} from "@finance/core/investment-positions";
import { isPurchaseInsideWallet } from "@finance/core/categories";
import {
  BITCOIN_INSTRUMENT,
  isCryptoWallet,
} from "@finance/core/crypto-holdings";
import { resolveWalletId } from "@finance/core/investments";
import { fetchMonthlyClosesBySymbolInEur } from "@finance/core/market/fx";
import type { RecurringTemplateWithCategory } from "@finance/core/types/database";

import type { Db } from "./client";
import { dbError } from "./errors";
import { getInvestmentTransactions } from "./history";
import { getInvestmentPositions } from "./positions";
import { isMissingColumn } from "./schema";
import { getRecurringTemplates } from "./templates";

/**
 * A DCA and the position it feeds, for both apps.
 *
 * The DCA says what will be bought; the position says what is held. So a DCA
 * opens its position, or takes over the one that already holds its fund, and
 * keeps its name and fund in step — but when it goes, or goes to another
 * fund, what it bought stays (`docs/decisions/0033`).
 */

/**
 * Keep the position a purchase-inside-a-wallet template feeds in step with
 * the template: its wallet, its name, its category and its instrument. Such
 * a template ("DCA PEA") is what grows the position, so a position that
 * named another wallet or fund than the template would be the Placements
 * screen and the charges disagreeing about the same money.
 *
 * With no position of its own yet, a template takes over the one that holds
 * its fund with no DCA feeding it (`positionToTakeOver`) — a DCA deleted and
 * set up again grows the same line — and opens one otherwise.
 *
 * Best-effort, like everything that follows a template save: a failure
 * leaves the position as it was and does not undo the save.
 *
 * `balanceAsOf` dates a position opened here from before today, when some of
 * what the template already wrote is its.
 */
export async function syncInvestmentPositionFromRecurring(
  db: Db,
  userId: string,
  templateId: string,
  { balanceAsOf }: { balanceAsOf?: string } = {},
): Promise<void> {
  const { data: template, error } = await db
    .from("recurring_templates")
    .select("*, categories(name, type, icon, counts_toward_summary)")
    .eq("id", templateId)
    .eq("user_id", userId)
    .single();

  if (error || !template) {
    return;
  }

  const row = template as RecurringTemplateWithCategory;
  if (!isPurchaseInsideWallet(row.categories)) {
    return;
  }

  const wallet = resolveWalletId(row.categories.name);
  const name = displayNameForRecurringTemplate(row);

  const isCrypto = isCryptoWallet(wallet);
  const hasInstrument =
    isCrypto ||
    (row.instrument_symbol !== null && row.instrument_name !== null);
  const instrumentSymbol = isCrypto
    ? BITCOIN_INSTRUMENT.symbol
    : row.instrument_symbol;
  const instrumentName = isCrypto
    ? BITCOIN_INSTRUMENT.name
    : row.instrument_name;

  let positions;
  try {
    positions = await getInvestmentPositions(db, userId);
  } catch {
    return;
  }
  const existing =
    positions.find(
      (position) => position.recurring_template_id === templateId,
    ) ??
    positionToTakeOver(positions, {
      wallet,
      categoryId: row.category_id,
      name,
      instrumentSymbol: hasInstrument ? instrumentSymbol : null,
    });

  if (existing) {
    const updatePayload: {
      recurring_template_id: string;
      wallet: typeof wallet;
      name: string;
      category_id: string;
      updated_at: string;
      instrument_symbol?: string;
      instrument_name?: string;
    } = {
      recurring_template_id: templateId,
      wallet,
      name,
      category_id: row.category_id,
      updated_at: new Date().toISOString(),
    };

    if (hasInstrument) {
      updatePayload.instrument_symbol = instrumentSymbol!;
      updatePayload.instrument_name = instrumentName!;
    }

    await db
      .from("investment_positions")
      .update(updatePayload)
      .eq("id", existing.id)
      .eq("user_id", userId);

    return;
  }

  await db.from("investment_positions").insert({
    user_id: userId,
    wallet,
    recurring_template_id: templateId,
    name,
    category_id: row.category_id,
    initial_balance: 0,
    current_value: null,
    share_count: null,
    instrument_symbol: hasInstrument ? instrumentSymbol : null,
    instrument_name: hasInstrument ? instrumentName : null,
    ...(balanceAsOf ? { balance_as_of: balanceAsOf } : {}),
  });
}

/** What became of the position a DCA was feeding. */
export type StandingOutcome =
  /** The DCA fed none. */
  | { position: "none" }
  /** It holds nothing, and was left alone: the caller's to remove or reuse. */
  | { position: "empty"; id: string }
  /** What it holds is written down, and it needs no DCA to say it. */
  | { position: "stands"; id: string }
  /** Before migration 090, where that was asked for. Nothing was changed. */
  | { position: "unsupported" }
  | { error: string };

export interface StandAloneOptions {
  /** The last day whose purchases are still this position's. */
  upTo: string;
  /**
   * The DCA lives on and will feed another position, so its past purchases
   * must be marked as this one's: without the mark (migration 090) nothing
   * is done. Otherwise the DCA is being deleted, and the database clears the
   * link itself when it goes.
   */
  dcaStays: boolean;
  /** Where monthly closes come from; the market unless a test says. */
  readCloses?: typeof fetchMonthlyClosesBySymbolInEur;
}

/**
 * Make the position a DCA feeds stand on its own, while the DCA is still
 * there to say what it bought: its purchases are marked as the position's,
 * and its figures are written down as they show (`standingPosition`).
 *
 * In that order, so stopping halfway leaves the figures as they were: a
 * purchase marked and still linked is the same purchase. Called before the
 * DCA is deleted or changed; a failure is reported and the caller stops
 * there, since going on would lose what is held.
 */
export async function letPositionStandAlone(
  db: Db,
  userId: string,
  templateId: string,
  {
    upTo,
    dcaStays,
    readCloses = fetchMonthlyClosesBySymbolInEur,
  }: StandAloneOptions,
): Promise<StandingOutcome> {
  try {
    const positions = await getInvestmentPositions(db, userId);
    const row = positions.find(
      (position) => position.recurring_template_id === templateId,
    );
    if (!row) {
      return { position: "none" };
    }

    const [templates, transactions] = await Promise.all([
      getRecurringTemplates(db, userId),
      getInvestmentTransactions(db, userId),
    ]);
    const read = { positions, templates, transactions, asOfDate: upTo };
    let standing = standingPosition(row, read);
    if (standing.figures === null) {
      return { position: "empty", id: row.id };
    }
    // Only a DCA of a fixed amount into typed shares needs the market.
    if (standing.unpriced && standing.instrumentSymbol) {
      const closes = await readCloses([standing.instrumentSymbol]);
      standing = standingPosition(row, {
        ...read,
        history: closes[standing.instrumentSymbol],
      });
    }

    const { error: markError } = await db
      .from("transactions")
      .update({ investment_position_id: row.id })
      .eq("user_id", userId)
      .eq("recurring_template_id", templateId)
      .lte("occurred_on", upTo)
      .is("investment_position_id", null);
    const marked = !isMissingColumn(markError);
    if (markError && marked) {
      return { error: dbError(markError) };
    }
    if (!marked && dcaStays) {
      return { position: "unsupported" };
    }
    // Unpriced but marked, its purchases go on adding to it as they are read,
    // and find their shares when the market answers again. With neither, its
    // figures would be wrong for good.
    if (standing.unpriced && !marked) {
      return { error: "actions.couldNotPrice" };
    }

    const { error } = await db
      .from("investment_positions")
      .update({
        ...(standing.unpriced || standing.figures === null
          ? {}
          : {
              initial_balance: standing.figures.initialBalance,
              share_count: standing.figures.shareCount,
              current_value: standing.figures.currentValue,
            }),
        category_id: standing.categoryId,
        instrument_symbol: standing.instrumentSymbol,
        instrument_name: standing.instrumentName,
        ...(dcaStays ? { recurring_template_id: null } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", row.id)
      .eq("user_id", userId);

    return error
      ? { error: dbError(error) }
      : { position: "stands", id: row.id };
  } catch (error) {
    return { error: dbError(error as { code?: string; message?: string }) };
  }
}

/** Remove a position that held nothing, once the DCA that opened it is gone. */
export async function removeEmptyPosition(
  db: Db,
  userId: string,
  positionId: string,
): Promise<void> {
  await db
    .from("investment_positions")
    .delete()
    .eq("user_id", userId)
    .eq("id", positionId);
}
