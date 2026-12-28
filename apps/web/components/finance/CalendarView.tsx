"use client";

import { useMemo, useOptimistic, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { TransactionForm } from "@/components/finance/TransactionForm";
import { PlannedOccurrenceSheet } from "@/components/finance/PlannedOccurrenceSheet";
import { amountClass } from "@finance/core/category-styles";
import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import { useQuickAdd } from "@/components/layout/QuickAddProvider";
import { RowCheckbox, SelectionBar } from "@/components/finance/SelectionBar";
import { useToast } from "@/components/layout/ToastProvider";
import { useDeletedToast } from "@/lib/use-deleted-toast";
import { FulfilmentDot } from "@/components/finance/FulfilmentDot";
import { deleteTransactions, moveTransactions } from "@/lib/actions/finance";
import {
  planSelectionMove,
  selectAllState,
  summarizeSelection,
  toggleSelectAll,
  toggleSelected,
} from "@finance/core/selection";
import { CalendarPulse } from "@/components/finance/CalendarPulse";
import { FadeIn, FadeInItem } from "@/components/motion/FadeIn";
import {
  CURRENCY_SYMBOLS,
  formatMonthLabel,
  todayIsoLocal,
} from "@finance/core/constants";
import { amountSign } from "@finance/core/amount-sign";
import {
  FULFILMENT_STATE_KEY,
  indexFulfilmentStates,
} from "@finance/core/fulfilment-state";
import { computeMonthlyBudget } from "@finance/core/budget";
import {
  buildCalendarWeeks,
  buildPulseDays,
  calendarMonthTotals,
  computeDayTotals,
  defaultSelectedDate,
  formatCalendarDate,
  formatShortAmount,
  groupTransactionsByDate,
  plannedTotals,
  weekdayLabels,
} from "@finance/core/calendar";
import { PAGE_CHIP } from "@/components/pages/parts";
import { cn } from "@/lib/utils";
import { useCurrency, useFormatCurrency } from "@/lib/use-currency";
import type {
  Category,
  RecurringTemplateWithCategory,
  TransactionWithCategory,
} from "@finance/core/types/database";
import { useLocale, useT } from "@/lib/locale-context";
import { plannedOccurrenceNote } from "@finance/core/dca-need";

/** Stable identity, so the derived selection does not change every render. */
const EMPTY_SELECTION: ReadonlySet<string> = new Set();

interface CalendarViewProps {
  transactions: TransactionWithCategory[];
  /** The month's charges still to come, drawn rather than stored. */
  planned?: PlannedOccurrence[];
  categories: Category[];
  recurringTemplates: RecurringTemplateWithCategory[];
  /** Rows the user has confirmed settle a recurring charge. */
  confirmedTransactionIds?: string[];
  /** Rows the matcher has offered as settling one, awaiting a press. */
  proposedTransactionIds?: string[];
  year: number;
  month: number;
  /**
   * The categories of the wallets the bank debits from the account
   * (Bitstack), whose buys are money out where a DCA bought at the broker's
   * is not.
   */
  debitedCategoryIds?: string[];
}

/** Nothing deleted yet: the optimistic set's resting state. */
const NONE_DELETED: ReadonlySet<string> = new Set();

export function CalendarView({
  transactions: loaded,
  planned = [],
  categories,
  recurringTemplates,
  confirmedTransactionIds,
  proposedTransactionIds,
  year,
  month,
  debitedCategoryIds,
}: CalendarViewProps) {
  const t = useT();
  const quickAdd = useQuickAdd();
  const [openPlanned, setOpenPlanned] = useState<PlannedOccurrence | null>(
    null,
  );
  const plannedByDate = useMemo(() => {
    const out = new Map<string, PlannedOccurrence[]>();
    for (const occurrence of planned) {
      out.set(occurrence.occurredOn, [
        ...(out.get(occurrence.occurredOn) ?? []),
        occurrence,
      ]);
    }
    return out;
  }, [planned]);
  const formatEuro = useFormatCurrency();
  const locale = useLocale();
  const { toast } = useToast();
  const toastDeleted = useDeletedToast();
  // Rows deleted leave the day at once; a failed delete brings them back.
  const [deletedIds, markDeleted] = useOptimistic(
    NONE_DELETED,
    (current, ids: readonly string[]) => new Set([...current, ...ids]),
  );
  const transactions = useMemo(
    () =>
      deletedIds.size === 0
        ? loaded
        : loaded.filter((tx) => !deletedIds.has(tx.id)),
    [loaded, deletedIds],
  );

  /** What each row can say about itself, by transaction id. */
  const fulfilmentStates = useMemo(
    () =>
      indexFulfilmentStates(
        proposedTransactionIds ?? [],
        confirmedTransactionIds ?? [],
      ),
    [proposedTransactionIds, confirmedTransactionIds],
  );
  // Row selection is keyed by day, the same way the day itself is keyed by
  // month above: changing day empties it by derivation, with no effect.
  const [rowSelection, setRowSelection] = useState<{
    date: string;
    mode: boolean;
    ids: ReadonlySet<string>;
  }>({ date: "", mode: false, ids: EMPTY_SELECTION });
  const [deletePending, startDelete] = useTransition();
  const [editTransaction, setEditTransaction] =
    useState<TransactionWithCategory | null>(null);
  const byDate = useMemo(
    () => groupTransactionsByDate(transactions),
    [transactions],
  );
  const weeks = useMemo(() => buildCalendarWeeks(year, month), [year, month]);
  const debited = useMemo(
    () => new Set(debitedCategoryIds ?? []),
    [debitedCategoryIds],
  );
  const monthTotals = useMemo(
    () =>
      calendarMonthTotals(
        computeMonthlyBudget(transactions, recurringTemplates),
        transactions,
        debited,
      ),
    [transactions, recurringTemplates, debited],
  );

  // Selection is keyed by month so navigating months resets to the
  // default day without needing a state-syncing effect.
  const monthKey = `${year}-${month}`;
  const [selection, setSelection] = useState<{
    monthKey: string;
    date: string;
  } | null>(null);

  const selectedDate =
    selection && selection.monthKey === monthKey
      ? selection.date
      : defaultSelectedDate(year, month, byDate);

  function setSelectedDate(date: string) {
    setSelection({ monthKey, date });
  }

  const selectedTransactions = byDate.get(selectedDate) ?? [];
  const selectedPlanned = plannedByDate.get(selectedDate) ?? [];
  const visibleIds = selectedTransactions.map((tx) => tx.id);
  const onThisDay = rowSelection.date === selectedDate;
  const selected = onThisDay ? rowSelection.ids : EMPTY_SELECTION;
  const selectMode = onThisDay && rowSelection.mode;
  const selectionSummary = summarizeSelection(selectedTransactions, selected);
  const allState = selectAllState(visibleIds, selected);

  function setSelected(next: (current: ReadonlySet<string>) => Set<string>) {
    setRowSelection((current) => {
      const base =
        current.date === selectedDate ? current.ids : EMPTY_SELECTION;
      return { date: selectedDate, mode: true, ids: next(base) };
    });
  }

  function setSelectMode(mode: boolean) {
    setRowSelection({ date: selectedDate, mode, ids: EMPTY_SELECTION });
  }

  function leaveSelectMode() {
    setRowSelection({ date: selectedDate, mode: false, ids: EMPTY_SELECTION });
  }

  function handleBulkDelete() {
    startDelete(async () => {
      const ids = [...selected];
      markDeleted(ids);
      leaveSelectMode();
      const result = await deleteTransactions(ids);
      if (!result.success) {
        toast(result.error, "error");
        return;
      }
      toastDeleted(t("ledger.deleted", { count: result.deleted }), result.undo);
    });
  }

  function planMove(categoryId: string) {
    const target = categories.find((category) => category.id === categoryId);
    return target
      ? planSelectionMove(transactions, selected, {
          id: target.id,
          type: target.type,
        })
      : null;
  }

  function handleBulkMove(categoryId: string) {
    startDelete(async () => {
      const result = await moveTransactions([...selected], categoryId);
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      const name =
        categories.find((category) => category.id === categoryId)?.name ??
        t("ledger.theNewCategory");
      toast(t("ledger.moved", { count: result.moved ?? 0, name }), "success");
      leaveSelectMode();
    });
  }
  const selectedTotals = computeDayTotals(selectedTransactions, debited);
  const dayNet = selectedTotals.income - selectedTotals.outflow;
  const monthLabel = formatMonthLabel(year, month, locale);
  // The day the pointer is on, in the strip or in the grid: each lights it
  // in the other.
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const pulseDays = useMemo(
    () => buildPulseDays(weeks, byDate, plannedByDate, debited),
    [weeks, byDate, plannedByDate, debited],
  );

  // The header, the views and the month are the Ledger layout's
  // (`LedgerToolbar`), so they stay put while the views load.
  return (
    <>
      <FadeIn className="grid w-full min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,25rem)]">
        <FadeInItem className="flex min-w-0 flex-col gap-5">
          <CalendarPulse
            key={monthKey}
            label={monthLabel}
            days={pulseDays}
            totals={monthTotals}
            stillToCome={pulseDays.reduce(
              (sum, day) => sum + day.plannedOutflow,
              0,
            )}
            selectedDate={selectedDate}
            hoverDate={hoverDate}
            onHover={setHoverDate}
            onSelect={setSelectedDate}
          />

          {/* Almost edge to edge on a phone, where seven days need the width. */}
          <section
            className="-mx-2.5 min-w-0 sm:mx-0"
            aria-label={t("calendarView.monthlyCalendar")}
            onMouseLeave={() => setHoverDate(null)}
          >
            <div className="grid w-full grid-cols-7 gap-1 md:gap-2">
              {weekdayLabels(locale).map((label) => (
                <div
                  key={label}
                  className="px-2 pb-1 text-sm text-muted-foreground md:px-3.5"
                >
                  <span className="sm:hidden">{label.charAt(0)}</span>
                  <span className="hidden sm:inline">{label}</span>
                </div>
              ))}
              {weeks.flat().map((day) => (
                <DayCell
                  key={day.date}
                  day={day}
                  totals={computeDayTotals(byDate.get(day.date) ?? [], debited)}
                  planned={plannedTotals(
                    plannedByDate.get(day.date) ?? [],
                    debited,
                  )}
                  selected={day.date === selectedDate}
                  lit={hoverDate === day.date}
                  onSelect={() => setSelectedDate(day.date)}
                  onHover={() =>
                    setHoverDate(day.isCurrentMonth ? day.date : null)
                  }
                />
              ))}
            </div>
          </section>
        </FadeInItem>

        <FadeInItem className="min-w-0 lg:sticky lg:top-[calc(var(--shell-header-height)+0.75rem)]">
          <section
            className="flex min-w-0 flex-col gap-4 rounded-[1.75rem] bg-card p-5 md:p-7"
            aria-label={t("calendarView.selectedDay")}
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex min-h-9 items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">
                  {formatCalendarDate(selectedDate, locale)}
                </h2>
                <div className="flex shrink-0 items-center gap-1">
                  {selectMode ? (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() =>
                        setSelected((current) =>
                          toggleSelectAll(visibleIds, current),
                        )
                      }
                    >
                      {allState === "all"
                        ? t("ledger.clearAll")
                        : t("calendarView.all")}
                    </Button>
                  ) : null}
                  {selectedTransactions.length > 0 ? (
                    <Button
                      variant="link"
                      size="sm"
                      onClick={() =>
                        selectMode ? leaveSelectMode() : setSelectMode(true)
                      }
                    >
                      {selectMode ? t("ledger.selectDone") : t("ledger.select")}
                    </Button>
                  ) : null}
                </div>
              </div>
              {selectedTotals.count > 0 ? (
                <p
                  className={cn(
                    "privacy-amount font-serif text-5xl font-semibold leading-none tracking-[-0.02em]",
                    dayNet > 0 && "text-success",
                  )}
                >
                  {dayNet >= 0 ? "+" : "−"}
                  {formatEuro(Math.abs(dayNet))}
                </p>
              ) : null}
              <p className="text-sm text-muted-foreground">
                {selectedTotals.count === 0
                  ? t("calendarView.noTransactions")
                  : t("ledger.entryCount", { count: selectedTotals.count })}
                {selectedTotals.income > 0 && selectedTotals.outflow > 0 ? (
                  <span className="privacy-sensitive">
                    {" · "}
                    {t("calendarView.inAndOut", {
                      income: formatEuro(selectedTotals.income),
                      outflow: formatEuro(selectedTotals.outflow),
                    })}
                  </span>
                ) : null}
              </p>
            </div>

            {selectedTransactions.length + selectedPlanned.length > 0 ? (
              <div className="-mx-2.5 flex flex-col">
                {selectedTransactions.map((tx) => {
                  const fulfilment = fulfilmentStates.get(tx.id);
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() =>
                        selectMode
                          ? setSelected((current) =>
                              toggleSelected(current, tx.id),
                            )
                          : setEditTransaction(tx)
                      }
                      aria-label={t(
                        selectMode ? "ledger.selectRow" : "ledger.editRow",
                        { name: tx.categories.name },
                      )}
                      aria-pressed={
                        selectMode ? selected.has(tx.id) : undefined
                      }
                      className={cn(
                        "flex min-h-14 w-full items-center gap-3 rounded-control px-2.5 py-2 text-left transition-colors hover:bg-muted/60",
                        // The checkbox is what says a row is picked; the
                        // wash behind it only has to separate the picked
                        // rows from the rest, which the raised ground does.
                        selectMode && selected.has(tx.id) && "bg-muted",
                      )}
                    >
                      {selectMode ? (
                        <RowCheckbox
                          checked={selected.has(tx.id)}
                          label={t("ledger.selectRow", {
                            name: tx.categories.name,
                          })}
                          onChange={() =>
                            setSelected((current) =>
                              toggleSelected(current, tx.id),
                            )
                          }
                        />
                      ) : null}
                      <div className="min-w-0 flex-1">
                        {/* `items-baseline`, not `items-center`: this name is
                            allowed to wrap to two lines, and a centred dot
                            would then float in the middle of the block
                            instead of sitting beside the first word. */}
                        <p className="flex items-baseline gap-1.5 font-semibold leading-snug">
                          <span className="min-w-0">{tx.categories.name}</span>
                          <FulfilmentDot state={fulfilment} />
                        </p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {[
                            // Ahead of "recurring": this is the newer and more
                            // specific fact about the row, and it is the one
                            // the dot beside the name is pointing at.
                            fulfilment
                              ? t(FULFILMENT_STATE_KEY[fulfilment])
                              : null,
                            tx.recurring_template_id
                              ? t("calendarView.recurring")
                              : null,
                            tx.note,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "privacy-amount shrink-0 font-semibold tabular-nums",
                          amountClass(tx.categories.type),
                        )}
                      >
                        {amountSign(tx.categories.type)}
                        {formatEuro(Number(tx.amount))}
                      </span>
                    </button>
                  );
                })}
                {selectedPlanned.map((occurrence) => (
                  <button
                    key={occurrence.key}
                    type="button"
                    disabled={selectMode}
                    onClick={() => setOpenPlanned(occurrence)}
                    aria-label={`${occurrence.name}, ${t(occurrence.awaited ? "ledger.awaited" : "ledger.planned")}`}
                    className="flex min-h-14 w-full items-center gap-3 rounded-control px-2.5 py-2 text-left transition-colors hover:bg-muted/60 disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug text-muted-foreground">
                        {occurrence.categoryName}
                      </p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {[
                          t(
                            occurrence.awaited
                              ? "ledger.awaited"
                              : "ledger.planned",
                          ),
                          plannedOccurrenceNote(occurrence, t, locale),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <span className="privacy-amount shrink-0 font-semibold tabular-nums text-muted-foreground">
                      {amountSign(occurrence.categoryType)}
                      {formatEuro(occurrence.amount)}
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
            <button
              type="button"
              onClick={() => quickAdd?.open({ date: selectedDate })}
              className={cn(PAGE_CHIP, "w-full")}
            >
              {t("calendarView.addThatDay")}
            </button>
          </section>
        </FadeInItem>
      </FadeIn>

      <PlannedOccurrenceSheet
        occurrence={openPlanned}
        onOpenChange={(open) => {
          if (!open) {
            setOpenPlanned(null);
          }
        }}
        inCurrentMonth={todayIsoLocal().startsWith(
          `${year}-${String(month).padStart(2, "0")}`,
        )}
      />

      <SelectionBar
        summary={selectionSummary}
        pending={deletePending}
        onCancel={leaveSelectMode}
        onDelete={handleBulkDelete}
        categories={categories}
        planMove={planMove}
        onMove={handleBulkMove}
      />

      <TransactionForm
        categories={categories}
        open={editTransaction !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditTransaction(null);
          }
        }}
        transaction={editTransaction}
        onDeleting={(id) => markDeleted([id])}
      />
    </>
  );
}

type DayTotals = ReturnType<typeof computeDayTotals>;

/**
 * One day of the month: its number, and at its foot what came in and what
 * went out. A day with nothing recorded says in the muted tone what is
 * planned on it: what the day is expected to hold, not what it did. The day
 * being read is the light one; today carries a ring, so both can be true.
 */
function DayCell({
  day,
  totals,
  planned,
  selected,
  lit,
  onSelect,
  onHover,
}: {
  day: ReturnType<typeof buildCalendarWeeks>[number][number];
  totals: DayTotals;
  planned: ReturnType<typeof plannedTotals>;
  selected: boolean;
  /** Under the pointer in the strip above. */
  lit: boolean;
  onSelect: () => void;
  onHover: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const symbol = CURRENCY_SYMBOLS[useCurrency()];
  // A phone's cell has room for the figure or for its sign, not for both.
  const unit = (
    <span className="max-md:hidden">
      {"\u00a0"}
      {symbol}
    </span>
  );
  const recorded = totals.count > 0;
  const { income, outflow } = (recorded ? totals : planned) ?? {
    income: 0,
    outflow: 0,
  };
  const shown = day.isCurrentMonth && (income > 0 || outflow > 0);

  return (
    <button
      type="button"
      onClick={onSelect}
      onMouseEnter={onHover}
      aria-label={t("calendarView.dayLabel", {
        day: day.day,
        entries: recorded
          ? t("ledger.entryCount", { count: totals.count })
          : shown
            ? t("ledger.planned")
            : t("calendarView.noTransactions"),
      })}
      aria-pressed={selected}
      className={cn(
        "flex min-h-[4.5rem] min-w-0 cursor-pointer flex-col justify-between rounded-control p-1.5 text-left md:min-h-[6.25rem] md:rounded-card md:p-3.5",
        "transition-colors duration-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "bg-foreground text-background"
          : day.isCurrentMonth
            ? "bg-card hover:bg-muted"
            : "text-muted-foreground hover:bg-card",
        lit && !selected && "bg-muted",
        day.isToday && !selected && "ring-2 ring-inset ring-hairline-strong",
      )}
    >
      <span className="text-sm font-semibold leading-none md:text-base">
        {day.day}
      </span>
      {shown ? (
        <span
          className={cn(
            "privacy-amount flex flex-col text-[0.6875rem] font-medium leading-tight tabular-nums md:text-sm",
            !recorded && !selected && "text-muted-foreground",
          )}
        >
          {income > 0 ? (
            <span
              className={cn(
                "truncate",
                recorded && !selected && "text-success",
              )}
            >
              +{formatShortAmount(income, locale)}
              {unit}
            </span>
          ) : null}
          {outflow > 0 ? (
            <span className="truncate">
              −{formatShortAmount(outflow, locale)}
              {unit}
            </span>
          ) : null}
        </span>
      ) : null}
    </button>
  );
}
