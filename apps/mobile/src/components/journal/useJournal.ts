import { useCallback, useMemo, useState } from "react";
import { formatSigned } from "@finance/core/amount-sign";
import { computeMonthlyBudget } from "@finance/core/budget";
import { calendarMonthTotals } from "@finance/core/calendar";
import {
  indexFulfilmentStates,
  type FulfilmentState,
} from "@finance/core/fulfilment-state";
import { planSelectionMove, type MoveEffect } from "@finance/core/selection";

import type { MonthChoice } from "@/components/journal/JournalScreen";
import { usePlanMoney } from "@/components/plan/format";
import type { HeadFigure } from "@/components/ui/Screen";
import { useDeletedToast } from "@/hooks/useDeletedToast";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  JOURNAL_READS,
  plannedIn,
  readJournalMonth,
  recentCategories,
  type JournalMonth,
} from "@/lib/journal-data";
import { deleteTransactions, moveTransactions } from "@/lib/mutations";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useScreenMonth } from "@/providers/MonthProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * The month the Journal is on, read once and the same way for the calendar
 * and the list: its figure, its rows, what they say of themselves, and what
 * can be done to several at a time.
 */
export function useJournal() {
  const t = useT();
  const locale = useLocale();
  const { ownerId } = useOwner();
  const { toast } = useToast();
  const toastDeleted = useDeletedToast();
  const { whole, shown } = usePlanMoney();
  // Shared with the page « Mois », so changing view keeps the month.
  const { year, month, setMonth } = useScreenMonth();
  const [pending, setPending] = useState(false);

  const { data, refreshing, onRefresh, onRefreshAll, error } = useRefreshable(
    async (): Promise<JournalMonth | null> =>
      ownerId ? await readJournalMonth(ownerId, year, month, locale) : null,
    [ownerId, year, month, locale],
    { reads: JOURNAL_READS },
  );
  // Rows of the month just left are not this one's: the list waits.
  const journal =
    data && data.year === year && data.month === month ? data : null;

  const transactions = useMemo(() => journal?.transactions ?? [], [journal]);
  const planned = useMemo(() => (journal ? plannedIn(journal) : []), [journal]);
  const states: ReadonlyMap<string, FulfilmentState> = useMemo(
    () =>
      indexFulfilmentStates(
        (journal?.proposals ?? []).map((proposal) => proposal.transactionId),
        journal?.confirmed ?? new Set<string>(),
      ),
    [journal],
  );
  const recent = useMemo(() => recentCategories(transactions), [transactions]);

  // Bitstack's buys leave the account; a DCA bought at the broker does not.
  // The head keeps the last month's figure until the new one is read.
  const totals = useMemo(
    () =>
      data
        ? calendarMonthTotals(
            computeMonthlyBudget(data.transactions, data.templates),
            data.transactions,
            data.bank?.debited,
          )
        : null,
    [data],
  );
  const signed = useCallback(
    (value: number) => formatSigned(value, whole),
    [whole],
  );
  const figure: HeadFigure = {
    value: totals?.net ?? null,
    format: signed,
    line: totals
      ? `${t("calendarView.pulseIn", { amount: shown(totals.income) })}\n${t("calendarView.pulseOut", { amount: shown(totals.outflow) })}`
      : "\n",
  };
  const choice: MonthChoice = { year, month, onChange: setMonth };

  /** Deletes, says so, and offers to undo. True when it is done. */
  async function remove(ids: Iterable<string>): Promise<boolean> {
    setPending(true);
    const result = await deleteTransactions([...ids]);
    setPending(false);
    if (!result.success) {
      toast(result.error, "error");
      return false;
    }
    toastDeleted(t("ledger.deleted", { count: result.deleted }), result.undo);
    return true;
  }

  async function move(
    ids: Iterable<string>,
    categoryId: string,
  ): Promise<boolean> {
    setPending(true);
    const result = await moveTransactions([...ids], categoryId);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return false;
    }
    const name =
      journal?.categories.find((category) => category.id === categoryId)
        ?.name ?? t("ledger.theNewCategory");
    toast(t("ledger.moved", { count: result.moved ?? 0, name }), "success");
    return true;
  }

  /** What moving these rows would change, said before it is done. */
  function planMove(
    ids: ReadonlySet<string>,
    categoryId: string,
  ): MoveEffect | null {
    const target = journal?.categories.find(
      (category) => category.id === categoryId,
    );
    // Every row of the month, not only those in view: whether a merchant
    // keeps being filed the old way turns on rows a filter may be hiding.
    return target
      ? planSelectionMove(transactions, ids, {
          id: target.id,
          type: target.type,
        })
      : null;
  }

  return {
    journal,
    transactions,
    planned,
    states,
    recent,
    choice,
    figure,
    signed,
    error,
    refresh: { refreshing, onRefresh: onRefreshAll },
    retry: onRefresh,
    pending,
    remove,
    move,
    planMove,
  };
}
