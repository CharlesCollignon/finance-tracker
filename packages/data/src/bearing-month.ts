import { buildAttention, type AttentionItem } from "@finance/core/attention";
import {
  formatMonthLabel,
  getMonthBounds,
  shiftIsoDate,
  shiftMonth,
} from "@finance/core/constants";
import { monthLong } from "@finance/core/i18n/calendar-names";
import type { DcaMonth } from "@finance/core/dca-need";
import type { Locale } from "@finance/core/i18n/locale";
import { payTemplate, type LeftToSpend } from "@finance/core/left-to-spend";
import {
  spendingByMonth,
  topSpending,
  type CategorySpend,
  type DayOutflows,
  type MonthBalance,
} from "@finance/core/month-balance";
import { buildMonthTrust, type TrustSignal } from "@finance/core/month-trust";
import { withMyShare } from "@finance/core/my-share";
import { buildRunway } from "@finance/core/projection";
import type { PurchaseToConfirm } from "@finance/core/purchases-to-confirm";
import type { FulfilmentProposal } from "@finance/core/recurring-fulfilment";
import { firstCloseDay, type SetupFacts } from "@finance/core/setup-steps";
import { STATEMENT_REMINDER_DAY } from "@finance/core/statement-reminder";
import type { UpcomingCharge } from "@finance/core/still-to-come";
import type { RecurringTemplateWithCategory } from "@finance/core/types/database";
import { reviewedYear, yearReviewPrompt } from "@finance/core/year-review";

import { readCloseWait, type CloseWaitAccount } from "./bank-balance";
import { hasBankFeed } from "./bank-feed";
import {
  countPendingFeedItems,
  countSwallowedFeedItems,
  getRecurringProposals,
} from "./bank-inbox";
import { getCategories } from "./categories";
import type { Db } from "./client";
import { getDcaMonth } from "./dca-transfer";
import {
  getFulfilledKeys,
  getFulfilmentReport,
  type FulfilmentReport,
} from "./fulfilment";
import { readLeftToSpend } from "./left-to-spend";
import {
  readMonthBalance,
  type BalanceSource,
  type MonthBalanceRead,
} from "./month-balance";
import { getMonthCloseOverview, type MonthCloseOverview } from "./month-close";
import { readDismissedPrompts } from "./preferences";
import { getPurchasesToConfirm } from "./purchases-to-confirm";
import { readMyShare } from "./spaces";
import {
  hasFeedLines,
  NO_COVERAGE,
  readFeedCoverage,
  readStatementImports,
} from "./statements";
import { getRecurringTemplates } from "./templates";

/**
 * Le point for one month, for both apps: the web's Bearing
 * (`apps/web/lib/bearing/month.ts`) and the phone's (`lib/home-data.ts`)
 * were the same gathering written twice, and now hand this their client.
 *
 * The one thing it does not read itself is what the wallets are worth,
 * priced on the web's server: that is handed in (`investedValue`), and asked
 * only for the month in progress.
 */

/** How many months the spending bars look back over, the month shown included. */
const TREND_MONTHS = 6;

export interface BearingMonth {
  year: number;
  month: number;
  today: string;
  balance: MonthBalance;
  /** What the balance is pinned to: the bank's statement, a close, or nothing. */
  source: BalanceSource;
  /** With several current accounts, what each held: the balance taken apart. */
  accounts: MonthBalanceRead["accounts"];
  /** Recorded this month. */
  income: number;
  spent: {
    total: number;
    /**
     * Last month at the same point: its whole month for a month that has
     * ended, and up to today's day of the month for this one — comparing
     * three weeks against four would make every month look like a win.
     */
    previous: number | null;
    trend: { monthKey: string; label: string; total: number }[];
  };
  spending: {
    top: CategorySpend[];
    rest: number;
    total: number;
  };
  /**
   * « Avec ma part du commun », for someone in a shared space under « Moi »:
   * whether the spending above counts their part of the space, and that
   * part. Null where it is not offered.
   */
  myShare: { on: boolean; part: number | null } | null;
  /** What left the account, or is set to, day by day: the curve's markers. */
  outflows: DayOutflows[];
  /** Still to come in this month; null for a month that has ended. */
  upcoming: {
    charges: UpcomingCharge[];
    leaving: number;
    arriving: number;
  } | null;
  /** The month in progress only — the run and wallets are about now. */
  run: { streak: number; best: number } | null;
  /**
   * The month close, for the month in progress: the months closed, the one
   * due, and what its sheet reads. It moved here from the Plan in October
   * 2026 — a month is closed where the month is read.
   */
  close: {
    overview: MonthCloseOverview;
    /** A month's fixed costs: the days a close's savings would cover. */
    monthlyCommitted: number;
    /** The accounts the month due waits on, when the bank should close it. */
    wait: CloseWaitAccount[];
  } | null;
  invested: number | null;
  attention: AttentionItem[];
  /**
   * « Fiabilité du mois »: what backs the month's figures — how far the
   * lines reach, the charges arrived and awaited, what waits in the review,
   * and the close. Empty for a month ahead.
   */
  trust: TrustSignal[];
  /**
   * Movements that look like a charge that has arrived, waiting for a yes or
   * a no. The month in progress only: it is the one whose forecast a salary
   * already paid would otherwise count a second time.
   */
  arrived: FulfilmentReport | null;
  /**
   * Purchases inside a wallet whose day has come, waiting for the user to say
   * whether they went through. The month in progress, with a bank feeding
   * the ledger, only: without one they are written on their day.
   */
  purchases: PurchaseToConfirm[];
  /**
   * The DCA card (`dcaMonth`): the month the transfer to the broker pays
   * for, whether it was sent, its DCAs going through, the months funded in a
   * row. The month in progress only.
   */
  dca: DcaMonth | null;
  /**
   * The bank's movement that looks like that transfer, confirmed on the card
   * and so left out of `arrived`.
   */
  dcaProposal: FulfilmentProposal | null;
  /**
   * « Il vous reste »: what the account can still give before the next pay
   * day. The month in progress with a balance only.
   */
  left: LeftToSpend | null;
  /**
   * What Le point's setup cards ask about (`nextSetupStep`), all but the bank
   * invitation, which the page decides. The month in progress only.
   */
  setup: (Omit<SetupFacts, "bankInvited"> & { firstCloseOn: string }) | null;
  /**
   * The year « Votre année » is ready for, in January until « Vu »; null
   * otherwise. The month in progress only.
   */
  yearReady: number | null;
  /** Any recurring template active: without one, nothing is ever to come. */
  recurring: boolean;
  /** Nothing recorded, nothing planned and no balance: a first visit. */
  empty: boolean;
}

function monthKeyOf(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

/**
 * Everything Le point shows for one month.
 *
 * One month and not "today", because the question the screen answers is the
 * month's: what the account holds, where the month ends, and what it went
 * on. A past month answers it with what happened, a future one with what the
 * charges call for, and the month in progress with both, joined at today.
 *
 * The balance is `./month-balance`'s, shared with the overdraft warning, so
 * the two apps and the warning draw the same curve.
 */
export async function readBearingMonth(
  db: Db,
  /** Whose month: the person's, or their space's. */
  userId: string,
  {
    year,
    month,
    today,
    locale,
    myShare = null,
    templates: known,
    investedValue,
  }: {
    year: number;
    month: number;
    today: string;
    locale: Locale;
    /**
     * « Avec ma part du commun »: whether the spending figures count the
     * person's part of their shared space (6b). Null when it is not offered
     * — someone in no space, or the space itself on screen.
     */
    myShare?: boolean | null;
    /** The templates, when the caller has them already for this render. */
    templates?: RecurringTemplateWithCategory[];
    /**
     * What the wallets are worth today, read the app's own way; left out by
     * the phone, whose Patrimoine says it a swipe away.
     */
    investedValue?: () => Promise<number>;
  },
): Promise<BearingMonth> {
  const { start: first, end: last } = getMonthBounds(year, month);
  const period = last < today ? "past" : first > today ? "future" : "current";
  const isCurrent = period === "current";
  const previousMonth = shiftMonth(year, month, -1);

  // Read in three rounds, each asking at once for all it can: this month's
  // screen is the first one opened, and a phone waits a whole round trip for
  // every read asked after another.
  const [
    templates,
    fulfilledKeys,
    closes,
    bankFed,
    feeds,
    coverage,
    // Le point's own cards, for the month in progress only.
    dismissed,
    categories,
    transferMonth,
  ] = await Promise.all([
    known ?? getRecurringTemplates(db, userId),
    getFulfilledKeys(db, userId),
    getMonthCloseOverview(db, userId, today, locale),
    hasBankFeed(db, userId),
    // Any line at all, the bank's or a statement's: what decides whether
    // there is a review to count and a repeat to notice.
    hasFeedLines(db, userId),
    // The lines dated in this month, for « Fiabilité du mois ».
    period === "future"
      ? NO_COVERAGE
      : readFeedCoverage(db, userId, first, last),
    isCurrent ? readDismissedPrompts(db, userId) : ([] as string[]),
    isCurrent ? getCategories(db, userId) : [],
    isCurrent ? getDcaMonth(db, userId, today) : null,
  ]);

  /* ----------------------------------------------- the balance and rows */

  // The months the spending bars look back over, read with the balance's
  // own range in one pass.
  const trendFrom = shiftMonth(year, month, -(TREND_MONTHS - 1));
  const readFrom = getMonthBounds(trendFrom.year, trendFrom.month).start;
  // Last month's statement is asked after for someone who brings their own.
  const statementAwaited =
    isCurrent &&
    feeds &&
    !bankFed &&
    Number(today.slice(8, 10)) >= STATEMENT_REMINDER_DAY;
  const [
    {
      balance,
      source,
      accounts,
      rows,
      upcoming: shownUpcoming,
      outflows,
      debited,
    },
    shared,
    report,
    total,
    pending,
    swallowed,
    proposals,
    closeWait,
    statements,
  ] = await Promise.all([
    readMonthBalance(db, userId, {
      year,
      month,
      today,
      templates,
      fulfilledKeys,
      closes,
      bankFed,
      readFrom,
    }),
    myShare ? readMyShare(db, userId, readFrom, last) : null,
    // A report that could not be read is a card not shown, not a page that
    // fails.
    isCurrent
      ? getFulfilmentReport(
          db,
          userId,
          templates,
          categories,
          year,
          month,
        ).catch(() => null)
      : null,
    isCurrent && investedValue ? investedValue() : null,
    // Lines wait for a category, and charges repeat, wherever lines have
    // come in — a statement's as much as the bank's.
    isCurrent && feeds ? countPendingFeedItems(db, userId) : 0,
    isCurrent && bankFed ? countSwallowedFeedItems(db, userId) : 0,
    isCurrent && feeds ? getRecurringProposals(db, userId, today) : [],
    isCurrent ? readCloseWait(db, userId, closes.next, today) : [],
    statementAwaited ? readStatementImports(db, userId) : [],
  ]);

  /* ------------------------------------------------------- the spending */

  // With the person's part of the space, the spending is counted on their
  // rows less the transfers to the joint account, plus their part of what
  // the space spent (`withMyShare`). The balance above is untouched.
  const spendRows = shared
    ? withMyShare(rows, shared.rows, shared.share)
    : rows;

  const inMonth = spendRows.filter(
    (tx) => tx.occurred_on >= first && tx.occurred_on <= last,
  );
  const trendKeys = Array.from({ length: TREND_MONTHS }, (_, index) => {
    const at = shiftMonth(year, month, index - (TREND_MONTHS - 1));
    return { ...at, key: monthKeyOf(at.year, at.month) };
  });
  const byMonth = spendingByMonth(
    spendRows,
    trendKeys.map((entry) => entry.key),
  );
  const previousKey = monthKeyOf(previousMonth.year, previousMonth.month);
  const sameDay = today.slice(8, 10);
  const previousSoFar = isCurrent
    ? spendingByMonth(
        spendRows.filter((tx) => tx.occurred_on.slice(8, 10) <= sameDay),
        [previousKey],
      ).get(previousKey)
    : byMonth.get(previousKey);

  const spending = topSpending(inMonth, 4);

  /* --------------------------------------- what only the present has */

  let run: BearingMonth["run"] = null;
  let close: BearingMonth["close"] = null;
  let invested: number | null = null;
  let attention: AttentionItem[] = [];
  let arrived: FulfilmentReport | null = null;
  let purchases: PurchaseToConfirm[] = [];
  let dca: DcaMonth | null = null;
  let dcaProposal: FulfilmentProposal | null = null;
  let left: LeftToSpend | null = null;
  let yearReady: number | null = null;
  let setup: BearingMonth["setup"] = null;

  if (isCurrent) {
    [left, purchases] = await Promise.all([
      readLeftToSpend(db, userId, {
        today,
        read: { balance, upcoming: shownUpcoming },
        templates,
        fulfilledKeys,
        closes,
        bankFed,
      }),
      bankFed
        ? getPurchasesToConfirm(db, userId, {
            templates,
            fulfilledKeys,
            debited,
            today,
          })
        : [],
    ]);
    // « Votre année », in January, until « Vu ».
    const reviewed = reviewedYear(today);
    yearReady =
      reviewed !== null && !dismissed.includes(yearReviewPrompt(reviewed))
        ? reviewed
        : null;
    setup = {
      bankFed,
      hasBalance: source !== "none",
      hasIncome: payTemplate(templates) !== null,
      hasCharges: templates.some(
        (template) => template.active && template.categories.type === "expense",
      ),
      hasClosed: closes.history.length > 0,
      readyToClose: closes.next !== null,
      dismissed,
      firstCloseOn: firstCloseDay(today, closes.settings.closeDay),
    };
    arrived = report;
    dca = transferMonth;
    if (dca && arrived) {
      const key = `${dca.templateId}:${dca.occurredOn}`;
      dcaProposal =
        arrived.proposals.find((proposal) => proposal.key === key) ?? null;
      arrived = {
        proposals: arrived.proposals.filter((proposal) => proposal.key !== key),
      };
    }

    if (closes.summary.sample > 0) {
      run = {
        streak: closes.summary.streak,
        best: closes.summary.bestStreak,
      };
    }

    close = {
      overview: closes,
      monthlyCommitted: buildRunway(0, templates, year, month).monthlyCommitted,
      wait: closeWait,
    };

    invested = total !== null && total > 0 ? total : null;

    // Last month's statement, for someone who brings their own: from the
    // day the reminder says it, until it is brought.
    let statementDue: { month: string } | null = null;
    if (statementAwaited) {
      const latest = statements.find((row) => row.undoneAt === null);
      const lastMonthEnd = shiftIsoDate(first, -1);
      if (latest && (!latest.to || latest.to < lastMonthEnd)) {
        statementDue = { month: monthLong(previousMonth.month, locale) };
      }
    }

    attention = buildAttention({
      swallowed,
      pendingInbox: pending,
      readyToClose: closes.next
        ? { monthLabel: closes.next.label, isBaseline: closes.next.isBaseline }
        : null,
      proposals: proposals.length,
      // The two questions Le point's own cards ask, counted here so the
      // strip is the one place that counts.
      arrived: arrived?.proposals.length ?? 0,
      purchases: purchases.length,
      statementDue,
    });
  }

  /* ---------------------------------------------- what backs the month */

  const monthKey = monthKeyOf(year, month);
  const closed = closes.history.find((row) => row.monthKey === monthKey);
  // Charges due by now: today in the month in progress, the whole of a
  // month that has ended.
  const dueBy = isCurrent ? today : last;
  const trust = buildMonthTrust({
    period,
    today,
    close: closed ? { unrecorded: closed.unrecorded, kept: closed.kept } : null,
    closeDue: isCurrent ? firstCloseDay(today, closes.settings.closeDay) : null,
    closable:
      closes.next !== null &&
      closes.next.year === year &&
      closes.next.month === month,
    feeds,
    coverage,
    charges: {
      // Rows a charge wrote, or the bank brought for one, due by now.
      arrived: rows.filter(
        (tx) =>
          tx.recurring_template_id !== null &&
          tx.occurred_on >= first &&
          tx.occurred_on <= dueBy,
      ).length,
      // Due, and not brought yet (`awaited occurrence`).
      awaited:
        shownUpcoming?.charges.filter(
          (charge) => charge.awaited === true && !charge.recorded,
        ).length ?? 0,
    },
  });

  const income = inMonth
    .filter((tx) => tx.categories.type === "income" && tx.occurred_on <= today)
    .reduce((sum, tx) => sum + Number(tx.amount), 0);

  return {
    year,
    month,
    today,
    balance,
    source,
    accounts,
    income,
    spent: {
      total: byMonth.get(monthKeyOf(year, month)) ?? 0,
      previous: previousSoFar ?? null,
      trend: trendKeys.map((entry) => ({
        monthKey: entry.key,
        label: formatMonthLabel(entry.year, entry.month, locale),
        total: byMonth.get(entry.key) ?? 0,
      })),
    },
    spending: {
      top: spending.top,
      rest: spending.rest,
      total: spending.total,
    },
    myShare:
      myShare === null
        ? null
        : { on: shared !== null, part: shared?.share ?? null },
    upcoming: shownUpcoming,
    outflows,
    run,
    close,
    invested,
    attention,
    trust,
    arrived: arrived && arrived.proposals.length > 0 ? arrived : null,
    purchases,
    dca,
    dcaProposal,
    left,
    setup,
    yearReady,
    recurring: templates.some((template) => template.active),
    empty:
      source === "none" &&
      rows.length === 0 &&
      templates.every((template) => !template.active),
  };
}
