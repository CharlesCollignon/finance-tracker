import {
  authSchema,
  recurringTemplateSchema,
  signUpSchema,
} from "@finance/core/validations/finance";
import {
  profileSchema,
  deleteConfirmSchema,
} from "@finance/core/validations/profile";
import { type AccountId } from "@finance/core/allocation";
import { todayIsoLocal } from "@finance/core/constants";
import { ISIN_REGEX } from "@finance/core/market/isin";
import {
  type MonthCloseResult,
  type RunMoment,
} from "@finance/core/month-close";

import { saveRecurringTemplate } from "@finance/data/recurring-templates";
import * as categories from "@finance/data/categories";
import * as account from "@finance/data/account";
import * as closing from "@finance/data/closing";
import * as feed from "@finance/data/feed-decisions";
import * as filingRules from "@finance/data/filing-rules";
import type { FilingRuleInput } from "@finance/core/validations/filing-rules";
import * as splits from "@finance/data/splits";
import * as investmentEvents from "@finance/data/investment-events";
import type { ReadEvent } from "@finance/core/investment-events";
import type { InvestmentEventInput } from "@finance/core/validations/investment-events";
import type { SplitInput } from "@finance/core/validations/splits";
import * as proposals from "@finance/data/recurring-proposals";
import * as decisions from "@finance/data/fulfilment-decisions";
import { explainAwaited } from "@finance/data/fulfilment";
import { answerCard } from "@finance/data/cards";
import type { FulfilmentMiss } from "@finance/core/recurring-fulfilment";
import * as deletions from "@finance/data/deletions";
import * as dcaTransfer from "@finance/data/dca-transfer";
import * as ledger from "@finance/data/ledger";
import { fileBankAccount } from "@finance/data/bank-accounts";
import * as plans from "@finance/data/wallet-plans";
import * as occurrences from "@finance/data/occurrences";
import * as recap from "@finance/data/weekly-recap";
import * as preferences from "@finance/data/preferences";
import * as aiConnection from "@finance/data/ai-connection";
import { recordActivity } from "@finance/data/activity";
import { saveBalanceReading as saveReading } from "@finance/data/balance-reading";
import { setupPrompt, type SetupStep } from "@finance/core/setup-steps";
import { yearReviewPrompt } from "@finance/core/year-review";
import type { NotificationKind } from "@finance/core/notification-kinds";
import type { ActionResult } from "@finance/core/action-result";
import type {
  BankAccountRole,
  SavingsAccountKind,
} from "@finance/core/types/database";
import { ownerFor } from "@/lib/owner";
import { supabase } from "@/lib/supabase";
import type { Locale } from "@finance/core/i18n/locale";
import { dbError } from "@finance/data/errors";

async function requireUserId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

/**
 * Run a write as the signed-in user: the phone's counterpart of the web's
 * `asUser`. No redraw to ask for — the client's fetch has already announced
 * the write to every screen that reads it.
 */
async function asUser<T extends object>(
  work: (userId: string) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" } as ActionResult<T>;
  }
  return work(userId);
}

/**
 * Run a write on the shared screens' owner: the person's own money, or
 * their space's under « Commun » (`lib/owner.ts`) — the web's `asOwner`.
 */
async function asOwner<T extends object>(
  work: (ownerId: string) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  return asUser((userId) => work(ownerFor(userId)));
}

export async function createTransaction(
  input: ledger.NewTransaction,
): Promise<ActionResult> {
  const result = await asOwner((userId) =>
    ledger.createTransaction(supabase, userId, input),
  );
  if (result.success) {
    // Counted for the audience figures (migration 058); never waited on.
    void recordActivity(supabase, "add");
  }
  return result;
}

export async function updateTransaction(
  input: ledger.TransactionChange,
): Promise<ActionResult> {
  return asOwner((userId) => ledger.updateTransaction(supabase, userId, input));
}

export async function deleteTransaction(
  id: string,
): Promise<ActionResult<{ undo: deletions.UndoToken }>> {
  return asOwner((userId) => ledger.deleteTransaction(supabase, userId, id));
}

/** Take back one delete — transactions or a category — by its token. */
export async function restoreDeletion(
  token: string,
): Promise<ActionResult<{ restored: number }>> {
  return asOwner((userId) => deletions.restoreDeletion(supabase, userId, token));
}

/**
 * Saves a wallet position. Mirrors the web upsertInvestmentPosition query;
 * mobile edits an existing position's figures rather than creating one from
 * scratch, so name/category/template stay as they are unless supplied.
 */
export async function saveInvestmentPosition(input: {
  positionId: string;
  initialBalance: number;
  currentValue: number | null;
  shareCount: number | null;
  /** Annual ongoing charge as a fraction: 0.002 = 0.20%. */
  ongoingCharge?: number | null;
  /** Another listing to price it from; left out while it stays the same. */
  instrument?: { symbol: string | null; name: string | null };
  /** Undefined leaves it as it is; null clears it. */
  isin?: string | null;
}): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" };
  }

  if (!Number.isFinite(input.initialBalance) || input.initialBalance < 0) {
    return { error: "actions.invalidStartingBalance" };
  }
  if (input.isin && !ISIN_REGEX.test(input.isin)) {
    return { error: "errors.notAnIsin" };
  }
  // The web's rule: a price says nothing without a count to multiply.
  if (input.instrument?.symbol && !input.shareCount && !input.currentValue) {
    return { error: "errors.sharesForLivePrice" };
  }

  const { error } = await supabase
    .from("investment_positions")
    .update({
      initial_balance: input.initialBalance,
      current_value: input.currentValue,
      share_count: input.shareCount,
      // Undefined means the caller is not editing the charge; null clears it.
      ...(input.ongoingCharge === undefined
        ? {}
        : { ongoing_charge: input.ongoingCharge }),
      ...(input.instrument
        ? {
            instrument_symbol: input.instrument.symbol,
            instrument_name: input.instrument.name,
          }
        : {}),
      ...(input.isin === undefined ? {} : { isin: input.isin }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.positionId)
    .eq("user_id", userId);

  if (error) {
    return { error: dbError(error) };
  }
  return { success: true };
}

export async function removeInvestmentPosition(
  positionId: string,
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" };
  }

  const { error } = await supabase
    .from("investment_positions")
    .delete()
    .eq("id", positionId)
    .eq("user_id", userId);

  if (error) {
    return { error: dbError(error) };
  }
  return { success: true };
}

export async function upsertCategory(
  input: Omit<categories.CategoryChange, "icon"> & { icon?: string | null },
): Promise<ActionResult> {
  return asOwner((userId) =>
    categories.upsertCategory(supabase, userId, {
      ...input,
      icon: input.icon ?? undefined,
    }),
  );
}

export async function setCategoryArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult> {
  return asOwner((userId) =>
    categories.setCategoryArchived(supabase, userId, id, archived),
  );
}

export async function deleteCategory(
  id: string,
): Promise<ActionResult<{ undo: deletions.UndoToken }>> {
  return asOwner((userId) => categories.deleteCategory(supabase, userId, id));
}

export async function unskipRecurringOccurrence(
  templateId: string,
  occurredOn: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    occurrences.unskipRecurringOccurrence(
      supabase,
      userId,
      templateId,
      occurredOn,
    ),
  );
}

export async function upsertRecurringTemplate(
  input: Record<string, unknown>,
): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" };
  }

  const parsed = recurringTemplateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "errors.invalidInput" };
  }

  const saved = await saveRecurringTemplate(supabase, ownerFor(userId), parsed.data, {
    startThisMonth: input.startThisMonth === true,
    applyToThisMonth: input.applyToThisMonth === true,
  });
  return "error" in saved ? { error: saved.error } : { success: true };
}

export async function deleteRecurringTemplate(
  id: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    occurrences.deleteRecurringTemplate(supabase, userId, id),
  );
}

export async function toggleRecurringActive(
  id: string,
  active: boolean,
): Promise<ActionResult> {
  return asOwner((userId) =>
    occurrences.toggleRecurringActive(supabase, userId, id, active),
  );
}

/**
 * Write the charges whose day has come — `@finance/data/occurrences` — for
 * the owner on screen, named by the caller so a switch that has just
 * happened is the one filled.
 */
export async function fillThisMonth(ownerId?: string): Promise<{
  created: number;
  error?: string;
}> {
  const userId = await requireUserId();
  return userId
    ? occurrences.fillThisMonth(supabase, ownerId ?? ownerFor(userId))
    : { created: 0 };
}

export async function recordPlannedNow(
  templateId: string,
  occurredOn: string,
): Promise<ActionResult<{ transactionId: string }>> {
  return asOwner((userId) =>
    occurrences.recordPlannedNow(supabase, userId, templateId, occurredOn),
  );
}

export async function undoRecordPlanned(
  transactionId: string,
  templateId: string,
  occurredOn: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    occurrences.undoRecordPlanned(
      supabase,
      userId,
      transactionId,
      templateId,
      occurredOn,
    ),
  );
}

/**
 * Why the bank has not brought an occurrence yet, for the « Pas encore
 * passé » sheet. A read, kept beside the sheet's writes.
 */
export async function explainAwaitedOccurrence(
  templateId: string,
  occurredOn: string,
): Promise<ActionResult<{ miss: FulfilmentMiss | null }>> {
  return asOwner(async (userId) => ({
    success: true,
    miss: await explainAwaited(
      supabase,
      userId,
      templateId,
      occurredOn,
      todayIsoLocal(),
    ),
  }));
}

export async function skipPlannedOccurrence(
  templateId: string,
  occurredOn: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    occurrences.skipPlannedOccurrence(supabase, userId, templateId, occurredOn),
  );
}

export async function recordPurchaseInsideWallet(
  templateId: string,
  occurredOn: string,
  boughtOn?: string,
): Promise<ActionResult> {
  return asUser((userId) =>
    occurrences.recordPurchaseInsideWallet(
      supabase,
      userId,
      templateId,
      occurredOn,
      boughtOn,
    ),
  );
}

export async function updateProfile(fullName: string): Promise<ActionResult> {
  const parsed = profileSchema.safeParse({ fullName });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "errors.invalidInput" };
  }

  const { error } = await supabase.auth.updateUser({
    data: { full_name: parsed.data.fullName },
  });

  if (error) {
    return { error: dbError(error) };
  }
  return { success: true, message: "actions.profileUpdated" };
}

export async function deleteAllUserData(
  confirmation: string,
): Promise<ActionResult> {
  return asUser(async (userId): Promise<ActionResult> => {
    const parsed = deleteConfirmSchema.safeParse({ confirmation });
    if (!parsed.success) {
      return { error: "errors.deleteConfirmation" };
    }
    try {
      await account.deleteAllUserData(supabase, userId);
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "errors.invalidInput",
      };
    }
    return { success: true, message: "profile.dataDeleted" };
  });
}

/** Validate credentials shape for forms that don't go through AuthProvider. */
export function validateAuthInput(email: string, password: string) {
  return authSchema.safeParse({ email, password });
}

/** The same, for signing up: the password typed twice. */
export function validateSignUpInput(
  email: string,
  password: string,
  confirm: string,
) {
  return signUpSchema.safeParse({ email, password, confirm });
}

/**
 * One wallet's intent, a field at a time — `@finance/data/wallet-plans`,
 * which writes only the fields sent. The phone's own copy wrote every
 * column, so setting the PEA's opening date here wiped its target.
 */
export async function saveWalletPlan(
  input: plans.WalletPlanChange,
): Promise<ActionResult> {
  return asUser((userId) => plans.saveWalletPlan(supabase, userId, input));
}

/** Every target at once, across savings accounts and wallets. */
export async function saveAccountTargets(
  targets: { accountId: AccountId; targetWeight: number }[],
): Promise<ActionResult> {
  return asUser((userId) =>
    plans.saveAccountTargets(supabase, userId, targets),
  );
}

/**
 * Deletes several transactions at once.
 *
 * The row-level policy already scopes deletes to the caller; the explicit
 * user_id filter keeps it that way if the policy is ever loosened.
 */
export async function deleteTransactions(
  ids: string[],
): Promise<ActionResult<{ deleted: number; undo: deletions.UndoToken }>> {
  return asOwner((userId) => ledger.deleteTransactions(supabase, userId, ids));
}

/**
 * Moves several transactions into another category.
 *
 * The web twin carries the reasoning. The check worth repeating here: the
 * target category is confirmed to belong to this user before the update,
 * because the policy on `transactions` polices which rows may be written and
 * not what they may point at.
 */
export async function moveTransactions(
  ids: string[],
  categoryId: string,
): Promise<ActionResult<{ moved: number }>> {
  return asOwner((userId) =>
    ledger.moveTransactions(supabase, userId, ids, categoryId),
  );
}

/* ------------------------------------------------------------ closing a month */

/** Closing a month — `@finance/data/closing`, the same writes as the web's. */

export async function previewMonthCloseFor(
  year: number,
  month: number,
  closingBalance: number,
): Promise<ActionResult<{ result: MonthCloseResult }>> {
  return asOwner((userId) =>
    closing.previewClose(supabase, userId, year, month, closingBalance),
  );
}

export async function recordMonthClose(
  year: number,
  month: number,
  closingBalance: number,
  locale: Locale,
): Promise<ActionResult<{ result: MonthCloseResult; run: RunMoment | null }>> {
  const result = await asOwner((userId) =>
    closing.recordMonthClose(
      supabase,
      userId,
      year,
      month,
      closingBalance,
      locale,
    ),
  );
  if (result.success) {
    void recordActivity(supabase, "close");
  }
  return result;
}

export async function deleteMonthClose(
  year: number,
  month: number,
): Promise<ActionResult> {
  return asOwner((userId) =>
    closing.deleteMonthClose(supabase, userId, year, month),
  );
}

export async function updateUnrecordedCap(
  cap: number | null,
): Promise<ActionResult> {
  return asOwner((userId) => closing.updateUnrecordedCap(supabase, userId, cap));
}

export async function updateCloseDay(closeDay: number): Promise<ActionResult> {
  return asOwner((userId) => closing.updateCloseDay(supabase, userId, closeDay));
}

/* ------------------------------------------ charges the bank already paid */

/**
 * Confirming, refusing and undoing a fulfilment —
 * `@finance/data/fulfilment-decisions`, the same writes as the web's.
 * Nothing here runs on its own: every one is the direct result of a press.
 */

/** Yes: that movement is the occurrence this template called for. */
export async function fulfilOccurrence(
  templateId: string,
  occurredOn: string,
  transactionId: string,
  locale: Locale,
): Promise<ActionResult> {
  return asOwner((userId) =>
    decisions.fulfilOccurrence(
      supabase,
      userId,
      templateId,
      occurredOn,
      transactionId,
      locale,
    ),
  );
}

/** Put an income counted for next month back on the day it arrived. */
export async function moveBackEarlyIncome(
  transactionId: string,
  locale: Locale,
): Promise<ActionResult> {
  return asOwner((userId) =>
    decisions.moveBackEarlyIncome(supabase, userId, transactionId, locale),
  );
}

/** No: that is not what this charge was. */
export async function refuseFulfilment(
  templateId: string,
  occurredOn: string,
  transactionId: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    decisions.refuseFulfilment(
      supabase,
      userId,
      templateId,
      occurredOn,
      transactionId,
    ),
  );
}

/* ---------------------------------------------------- the review inbox */

/**
 * Filing, leaving out and putting back one bank row —
 * `@finance/data/feed-decisions`, the same rules as the web's and the
 * group decisions the web's `/api/bank/feed` route takes.
 */

export async function importFeedItem(
  itemId: string,
  categoryId: string,
  force = false,
): Promise<ActionResult<{ duplicateOf?: string }>> {
  return asOwner((userId) =>
    feed.importFeedItem(supabase, userId, itemId, categoryId, force),
  );
}

export async function ignoreFeedItem(itemId: string): Promise<ActionResult> {
  return asOwner((userId) => feed.ignoreFeedItem(supabase, userId, itemId));
}

export async function undoFeedDecision(itemId: string): Promise<ActionResult> {
  return asOwner((userId) => feed.undoFeedDecision(supabase, userId, itemId));
}

/** Every row an earlier sync merged away on its own, back in the inbox. */
export async function reopenSwallowedFeedItems(): Promise<
  ActionResult<{ reopened: number }>
> {
  return asOwner((userId) => feed.reopenSwallowedFeedItems(supabase, userId));
}

/* ------------------------------------------------ splits and receipts */

/**
 * One payment in several parts, and the receipt behind a row —
 * `@finance/data/splits` (migration 079), the web's own bodies.
 */

export async function splitTransaction(
  input: SplitInput,
): Promise<ActionResult<{ ids: string[] }>> {
  return asOwner((userId) => splits.splitTransaction(supabase, userId, input));
}

export async function unsplitTransaction(id: string): Promise<ActionResult> {
  return asOwner((userId) => splits.unsplitTransaction(supabase, userId, id));
}

export async function setReceipt(
  id: string,
  path: string | null,
): Promise<ActionResult> {
  return asOwner((userId) => splits.setReceipt(supabase, userId, id, path));
}

/* ------------------------------------------------------ the filing rules */

/**
 * The rules a person writes for filing a line — `@finance/data/filing-rules`
 * (migration 077), the web's own bodies, through the phone's own session.
 */

export async function addFilingRule(
  input: FilingRuleInput,
): Promise<ActionResult<{ id: string; words: string }>> {
  return asOwner((userId) => filingRules.addFilingRule(supabase, userId, input));
}

export async function updateFilingRule(
  id: string,
  input: FilingRuleInput,
): Promise<ActionResult> {
  return asOwner((userId) =>
    filingRules.updateFilingRule(supabase, userId, id, input),
  );
}

export async function deleteFilingRule(id: string): Promise<ActionResult> {
  return asOwner((userId) => filingRules.deleteFilingRule(supabase, userId, id));
}

/* ------------------------------- what the statement implies, as entries */

/**
 * Taking on or refusing a standing charge the statement implies —
 * `@finance/data/recurring-proposals`, the web's own bodies.
 */

export async function acceptRecurringProposal(
  key: string,
  /** In how many times, for a purchase paid in several. */
  times?: number,
): Promise<ActionResult<{ name?: string }>> {
  return asOwner((userId) =>
    proposals.acceptRecurringProposal(
      supabase,
      userId,
      key,
      todayIsoLocal(),
      times,
    ),
  );
}

export async function dismissRecurringProposal(
  key: string,
): Promise<ActionResult> {
  return asOwner((userId) =>
    proposals.dismissRecurringProposal(supabase, userId, key),
  );
}

/* ------------------------------------------------- the bank's accounts */

/**
 * Say what bank accounts are — one, from its row on the Bank screen, or
 * every new one at once, from « C'est bon ». The web's `fileBankAccounts`:
 * as Épargne, the Livret of that kind on Placements reads the account, made
 * under `livretName` when there is none. What comes back names the Livrets
 * that already read another account, for the screen to say so.
 *
 * Written through Supabase like every mutation here, so every screen that
 * reads accounts or Livrets hears of it. The months this makes closable are
 * closed by the next sync, which runs on the server.
 */
export async function fileBankAccounts(
  filings: {
    accountId: string;
    role: BankAccountRole;
    savingsKind: SavingsAccountKind | null;
    livretName?: string;
  }[],
): Promise<ActionResult<{ taken: string[] }>> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" };
  }

  const taken: string[] = [];
  for (const filing of filings) {
    const result = await fileBankAccount(supabase, userId, filing);
    if (result.error !== undefined) {
      return { error: result.error };
    }
    if (result.livret === "taken" && filing.livretName) {
      taken.push(filing.livretName);
    }
  }
  return { success: true, taken };
}

/* ------------------------------------------------------ the week's recap */

/** Put this week's recap card away, on every device. */
export function dismissWeeklyRecap(
  weekOf: string,
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    recap.dismissWeeklyRecap(supabase, userId, weekOf, locale),
  );
}

/* --------------------------------------------- Le point's setup cards */

/** What the account holds today, typed on Le point's setup card. */
export function saveBalanceReading(amount: number): Promise<ActionResult> {
  return asOwner((userId) =>
    saveReading(supabase, userId, { amount, today: todayIsoLocal() }),
  );
}

/** The app in front, for the audience figures (migration 058). */
export function recordAppOpened(): void {
  void recordActivity(supabase);
}

/** « Vu »: put « Votre année » away on Le point, on every device. */
export function dismissYearReview(
  year: number,
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    preferences.dismissPrompt(supabase, userId, yearReviewPrompt(year), locale),
  );
}

/** « Plus tard »: put one setup card away, for good and on every device. */
export function dismissSetupStep(
  step: Exclude<SetupStep, "bank">,
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    preferences.dismissPrompt(supabase, userId, setupPrompt(step), locale),
  );
}

/* ------------------------------------------- the transfer to the broker */

/**
 * Tick or untick « Payé par le virement au courtier » on a DCA: see
 * `setFundedByTransfer`.
 */
export function setFundedByTransfer(
  templateId: string,
  funded: boolean,
): Promise<ActionResult> {
  return asUser((userId) =>
    dcaTransfer.setFundedByTransfer(
      supabase,
      userId,
      templateId,
      funded,
      todayIsoLocal(),
    ),
  );
}

/* ------------------------------------------------------ the AI account */

/** Write the next reads with another model on the short list. */
export function chooseAiModel(modelId: string): Promise<ActionResult> {
  return asUser((userId) =>
    aiConnection.chooseAiModel(supabase, userId, modelId),
  );
}

/** Forget the connected AI account, and its key. */
export function disconnectAiAccount(): Promise<ActionResult> {
  return asUser((userId) => aiConnection.disconnectAiAccount(supabase, userId));
}

/* --------------------------------------------------- what to be told */

/** Turn one kind of notification on or off, for the account. */
/** Keep Placements' accounts in this order, here and on the web. */
export function saveAccountOrder(
  order: readonly string[],
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    preferences.setAccountOrder(supabase, userId, order, locale),
  );
}

/** « Mesure d'audience »: count this account in the audience figures, or not. */
export function setAudienceMeasurement(
  wanted: boolean,
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    preferences.setAudienceMeasurement(supabase, userId, wanted, locale),
  );
}

export function setNotificationPref(
  kind: NotificationKind,
  wanted: boolean,
  locale: Locale,
): Promise<ActionResult> {
  return asUser((userId) =>
    preferences.setNotificationPref(supabase, userId, kind, wanted, locale),
  );
}

/**
 * What happened inside a wallet (migration 080) —
 * `@finance/data/investment-events`, the web's actions. A wallet is a
 * person's, never a space's, so these run as the user.
 */
export async function addInvestmentEvent(
  input: InvestmentEventInput,
): Promise<ActionResult<{ id: string }>> {
  return asUser((userId) =>
    investmentEvents.addInvestmentEvent(supabase, userId, input),
  );
}

export async function deleteInvestmentEvent(id: string): Promise<ActionResult> {
  return asUser((userId) =>
    investmentEvents.deleteInvestmentEvent(supabase, userId, id),
  );
}

export async function importInvestmentEvents(
  read: ReadEvent[],
): Promise<ActionResult<{ added: number; known: number }>> {
  return asUser((userId) =>
    investmentEvents.importInvestmentEvents(supabase, userId, read),
  );
}

/**
 * Say how a card is debited, once (`cards`, migration 087): the person's
 * cards, as the bank page lists them.
 */
export async function answerCardDebit(input: {
  key: string;
  debit: "immediate" | "deferred";
  debitDay?: number;
}): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!userId) {
    return { error: "errors.notAuthenticated" };
  }
  return answerCard(supabase, userId, input);
}
