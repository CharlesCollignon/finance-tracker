import { useMemo, useState } from "react";
import { View } from "react-native";

import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import {
  buildCalendarWeeks,
  buildPulseDays,
  defaultSelectedDate,
  formatCalendarDate,
  groupTransactionsByDate,
  type PulseDay,
} from "@finance/core/calendar";
import { capitalised, formatLongDate } from "@finance/core/constants";
import type { Key } from "@finance/core/i18n/t";
import {
  selectAllState,
  summarizeSelection,
  toggleSelectAll,
  toggleSelected,
} from "@finance/core/selection";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { MonthStrip } from "@/components/calendar/MonthStrip";
import { JournalScreen } from "@/components/journal/JournalScreen";
import { EntryRow, PlannedRow } from "@/components/journal/rows";
import { useJournal } from "@/components/journal/useJournal";
import { RowsProvider } from "@/components/pages/SwipeRow";
import { PlannedOccurrenceSheet } from "@/components/PlannedOccurrenceSheet";
import { ScreenError } from "@/components/ScreenError";
import { SelectionBar } from "@/components/SelectionBar";
import { TransactionFormModal } from "@/components/TransactionFormModal";
import { Button } from "@/components/ui/Button";
import { ScreenBody } from "@/components/ui/Screen";
import { Bleed, Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { MASK } from "@/lib/blur-text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useQuickAdd } from "@/providers/QuickAddProvider";

/** Stable identity, so the derived selection keeps a steady reference. */
const NONE: ReadonlySet<string> = new Set();

/**
 * The Journal by the day: the month as a strip read under the finger, as a
 * grid of what each day brought and cost, and the day being read in full.
 */
export default function CalendarScreen() {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();
  const money = (value: number) => (hidden ? MASK : format(value));
  const quickAdd = useQuickAdd();
  const month = useJournal();
  const { journal, transactions, planned } = month;
  const { year, month: shownMonth } = month.choice;

  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);
  const [openPlanned, setOpenPlanned] = useState<PlannedOccurrence | null>(
    null,
  );
  // The rows picked are keyed by day, so changing day empties them by
  // derivation rather than through a state-syncing effect.
  const [picked, setPicked] = useState<{
    date: string;
    ids: ReadonlySet<string>;
  } | null>(null);

  const byDate = useMemo(
    () => groupTransactionsByDate(transactions),
    [transactions],
  );
  // What the month still has to bring, by day: drawn from the templates, not
  // stored, and muted wherever it shows.
  const plannedByDate = useMemo(() => {
    const days = new Map<string, PlannedOccurrence[]>();
    for (const occurrence of planned) {
      days.set(occurrence.occurredOn, [
        ...(days.get(occurrence.occurredOn) ?? []),
        occurrence,
      ]);
    }
    return days;
  }, [planned]);
  const weeks = useMemo(
    () => buildCalendarWeeks(year, shownMonth),
    [year, shownMonth],
  );
  // Bitstack's buys leave the account; a DCA bought at the broker does not.
  const debited = journal?.bank?.debited;

  // The day is keyed by month, so a month other than the one it was picked in
  // starts on its default day.
  const monthKey = `${year}-${shownMonth}`;
  const [choice, setChoice] = useState<{
    monthKey: string;
    date: string;
  } | null>(null);
  const date =
    choice?.monthKey === monthKey
      ? choice.date
      : defaultSelectedDate(year, shownMonth, byDate);
  const choose = (next: string) => setChoice({ monthKey, date: next });

  // The day a finger is on in the strip, lit in the grid as well.
  const [focusDate, setFocusDate] = useState<string | null>(null);
  const days = useMemo(
    () => buildPulseDays(weeks, byDate, plannedByDate, debited),
    [weeks, byDate, plannedByDate, debited],
  );
  const focus = days.find((day) => day.date === focusDate) ?? null;
  const read = days.find((day) => day.date === date) ?? null;

  const rows = byDate.get(date) ?? [];
  const toCome = plannedByDate.get(date) ?? [];

  const ids = picked?.date === date ? picked.ids : null;
  const picking = ids !== null;
  const visible = rows.map((tx) => tx.id);
  const pick = (next: ReadonlySet<string> | null) =>
    setPicked(next ? { date, ids: next } : null);

  /** What went out and came in on a day, or what is planned for it. */
  function dayLine(day: PulseDay): string {
    const parts: [Key, number][] =
      day.outflow > 0 || day.income > 0
        ? [
            ["calendarView.pulseOut", day.outflow],
            ["calendarView.pulseIn", day.income],
          ]
        : [
            ["calendarView.pulsePlannedOut", day.plannedOutflow],
            ["calendarView.pulsePlannedIn", day.plannedIncome],
          ];
    return capitalised(
      parts
        .filter(([, amount]) => amount > 0)
        .map(([key, amount]) => t(key, { amount: money(amount) }))
        .join(" · ") || t("calendarView.pulseNothing"),
    );
  }

  return (
    <JournalScreen
      month={month.choice}
      figure={{
        ...month.figure,
        reading: focus ? focus.income - focus.outflow : null,
        line: focus
          ? `${formatCalendarDate(focus.date, locale)}\n${dayLine(focus)}`
          : month.figure.line,
      }}
      under={
        <MonthStrip
          days={days}
          selectedDate={date}
          focusDate={focusDate}
          onFocus={setFocusDate}
          onSelect={choose}
        />
      }
    >
      <ScreenBody gap={28} refresh={month.refresh}>
        {month.error ? (
          <ScreenError message={month.error} onRetry={month.retry} />
        ) : !journal ? (
          <ScreenSkeleton rows={5} />
        ) : (
          <>
            <CalendarGrid
              weeks={weeks}
              byDate={byDate}
              plannedByDate={plannedByDate}
              selectedDate={date}
              litDate={focusDate}
              debited={debited}
              onSelect={choose}
            />

            <Section
              gap={6}
              title={capitalised(formatLongDate(date, locale))}
              detail={
                read ? dayLine(read) : t("calendarView.noTransactions")
              }
              action={
                <Button
                  label={t("ledger.add")}
                  size="sm"
                  onPress={() => quickAdd?.open({ date })}
                />
              }
            >
              <Bleed>
                <RowsProvider enabled>
                  {rows.map((tx) => (
                    <EntryRow
                      key={tx.id}
                      tx={tx}
                      state={month.states.get(tx.id)}
                      accounts={journal.accounts}
                      picking={
                        ids
                          ? {
                              picked: ids.has(tx.id),
                              toggle: () => pick(toggleSelected(ids, tx.id)),
                            }
                          : null
                      }
                      onEdit={() => setEditing(tx)}
                      onRemove={() => void month.remove([tx.id])}
                      onLongPress={() => pick(new Set([tx.id]))}
                    />
                  ))}
                </RowsProvider>
                {toCome.map((occurrence) => (
                  <PlannedRow
                    key={occurrence.key}
                    occurrence={occurrence}
                    dated={false}
                    disabled={picking}
                    onPress={() => setOpenPlanned(occurrence)}
                  />
                ))}
              </Bleed>
              {rows.length > 1 || picking ? (
                <View className="flex-row gap-2 pt-2">
                  {ids ? (
                    <>
                      <Button
                        label={
                          selectAllState(visible, ids) === "all"
                            ? t("ledger.clearAll")
                            : t("ledger.selectAll")
                        }
                        variant="secondary"
                        size="sm"
                        onPress={() => pick(toggleSelectAll(visible, ids))}
                      />
                      <Button
                        label={t("ledger.selectDone")}
                        variant="secondary"
                        size="sm"
                        onPress={() => pick(null)}
                      />
                    </>
                  ) : (
                    <Button
                      label={t("ledger.select")}
                      variant="secondary"
                      size="sm"
                      onPress={() => pick(NONE)}
                    />
                  )}
                </View>
              ) : null}
            </Section>
          </>
        )}
      </ScreenBody>

      <SelectionBar
        summary={summarizeSelection(rows, ids ?? NONE)}
        pending={month.pending}
        onCancel={() => pick(null)}
        onDelete={() =>
          void month.remove(ids ?? NONE).then((done) => done && pick(null))
        }
        categories={journal?.categories ?? []}
        planMove={(categoryId) => month.planMove(ids ?? NONE, categoryId)}
        onMove={(categoryId) =>
          void month
            .move(ids ?? NONE, categoryId)
            .then((done) => done && pick(null))
        }
      />

      <PlannedOccurrenceSheet
        occurrence={openPlanned}
        onClose={() => setOpenPlanned(null)}
      />

      {editing ? (
        <TransactionFormModal
          open
          onClose={() => setEditing(null)}
          categories={journal?.categories ?? []}
          transaction={editing}
          recentCategoryIds={month.recent}
        />
      ) : null}
    </JournalScreen>
  );
}
