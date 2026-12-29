import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import { useMemo, useState } from "react";
import { TextInput, View } from "react-native";
import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import {
  formatShortDate,
  getCurrentMonth,
  relativeDayLabel,
} from "@finance/core/constants";
import {
  buildLedgerView,
  hiddenFilterCount,
  ledgerCategoryOptions,
  type LedgerOrder,
  type LedgerTime,
  type LedgerTypeFilter,
} from "@finance/core/ledger-view";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  pruneSelection,
  selectAllState,
  summarizeSelection,
  toggleSelectAll,
  toggleSelected,
} from "@finance/core/selection";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { ConnectBankInvite } from "@/components/bank/ConnectBankInvite";
import { SwallowedRecovery } from "@/components/bank/SwallowedRecovery";
import { BankInboxSheet } from "@/components/BankInboxSheet";
import { EveryMonthResults } from "@/components/EveryMonthResults";
import { FiltersSheet } from "@/components/journal/FiltersSheet";
import { JournalScreen } from "@/components/journal/JournalScreen";
import { EntryRow, PlannedRow } from "@/components/journal/rows";
import { SkippedEntries } from "@/components/journal/SkippedEntries";
import { useJournal } from "@/components/journal/useJournal";
import { FadeIn } from "@/components/motion/FadeIn";
import { PageAction, PageHeading } from "@/components/pages/parts";
import { RowsProvider } from "@/components/pages/SwipeRow";
import { PlannedOccurrenceSheet } from "@/components/PlannedOccurrenceSheet";
import { ScreenError } from "@/components/ScreenError";
import { SelectionBar } from "@/components/SelectionBar";
import { ImportInvite } from "@/components/statements/ImportInvite";
import { TransactionFormModal } from "@/components/TransactionFormModal";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Press } from "@/components/ui/Press";
import { ScreenList } from "@/components/ui/Screen";
import { Bleed } from "@/components/ui/Section";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { useBankState } from "@/hooks/useBankState";
import { MASK } from "@/lib/blur-text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useQuickAdd } from "@/providers/QuickAddProvider";
import { PAGE } from "@/theme/pages";
import { FIELD_TEXT, ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/** Stable identity, so the derived selection keeps a steady reference. */
const NONE: ReadonlySet<string> = new Set();
const ALL = "all";

type Item =
  | { kind: "day"; key: string; label: string; amount: string | null }
  | { kind: "tx"; key: string; tx: TransactionWithCategory }
  | { kind: "planned"; key: string; occurrence: PlannedOccurrence };

/**
 * The Journal as a list: the month's entries day by day, a search over them
 * and over every other month, and one button for everything that narrows or
 * orders them.
 */
export default function TransactionsScreen() {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();
  const colors = useThemeColors();
  const router = useRouter();
  const quickAdd = useQuickAdd();
  const month = useJournal();
  const { journal, transactions, planned } = month;

  const [type, setType] = useState<LedgerTypeFilter>("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [account, setAccount] = useState(ALL);
  const [filtering, setFiltering] = useState(false);
  // What has happened, or what is still to come. A month with nothing in the
  // half asked for shows the other (`ledgerShowing`).
  const [time, setTime] = useState<LedgerTime>("past");
  const [order, setOrder] = useState<LedgerOrder>("newest");
  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);
  const [openPlanned, setOpenPlanned] = useState<PlannedOccurrence | null>(
    null,
  );
  /** The rows picked; null while none are being picked. */
  const [picked, setPicked] = useState<ReadonlySet<string> | null>(null);

  /*
   * `?review=inbox` is the address of the review, not of this screen: a push
   * tapped from the lock screen, or the end of a bank import, comes here with
   * it and the sheet opens on arrival — as soon as there is something to open
   * it onto. Null until somebody says otherwise, then whatever they said, so
   * a close still means closed while the address keeps its word. And every
   * way in stamps its ask with `at`: a new stamp is a new question, or a
   * review closed once would stay closed on a tab that stays mounted.
   */
  const params = useLocalSearchParams<{ review?: string; at?: string }>();
  const [inboxChoice, setInboxChoice] = useState<boolean | null>(null);
  const [askedAt, setAskedAt] = useState(params.at);
  if (askedAt !== params.at) {
    setAskedAt(params.at);
    setInboxChoice(null);
  }
  const inbox = journal?.inbox ?? [];
  const reviewing =
    inboxChoice ?? (params.review === "inbox" && inbox.length > 0);
  // Without a feed, the place the review would take invites one instead:
  // this screen is where typing every line in is felt most.
  const { bank } = useBankState();

  const accounts = journal?.accounts ?? null;
  const filter = useMemo(
    () => ({
      type,
      categoryId: category,
      query: search,
      accountId: accounts ? account : ALL,
    }),
    [type, category, search, account, accounts],
  );
  // Worked out once and the same way as on the web: which half of the month,
  // the rows the filter keeps, their order, their days, the figures over them.
  const view = useMemo(
    () =>
      buildLedgerView({
        transactions,
        planned,
        filter,
        time,
        order,
        accountOf: new Map(Object.entries(accounts?.of ?? {})),
      }),
    [transactions, planned, filter, time, order, accounts],
  );
  const { showing, visibleIds, shownCount, totalCount } = view;

  const items = useMemo((): Item[] => {
    const signed = (value: number) =>
      `${value >= 0 ? "+" : "−"}${format(Math.abs(value))}`;
    return view.days.flatMap((day): Item[] => [
      {
        kind: "day",
        key: `day:${day.date}`,
        label: relativeDayLabel(day.date, formatShortDate, locale),
        // Only when it adds something: with one row it repeated it.
        amount: day.rows.length > 1 ? signed(day.net) : null,
      },
      ...day.rows.map((tx): Item => ({ kind: "tx", key: tx.id, tx })),
      ...day.planned.map(
        (occurrence): Item => ({
          kind: "planned",
          key: `planned:${occurrence.key}`,
          occurrence,
        }),
      ),
    ]);
  }, [view.days, format, locale]);

  // A filter can hide rows still picked; pruning here rather than in an
  // effect means the hidden ones can never be acted on.
  const selected = useMemo(
    () => (picked ? pruneSelection(picked, visibleIds) : NONE),
    [picked, visibleIds],
  );
  // The rows « C'est arrivé ? » asks about are answered on Mois: this screen
  // says how many and leads there.
  const toConfirm = transactions.filter(
    (tx) => month.states.get(tx.id) === "proposed",
  ).length;

  const categories = useMemo(
    () => [
      { value: ALL, label: t("ledger.allCategories") },
      ...ledgerCategoryOptions(transactions, planned).map(({ id, name }) => ({
        value: id,
        label: name,
      })),
    ],
    [transactions, planned, t],
  );
  const accountOptions = accounts
    ? [
        { value: ALL, label: t("ledger.allAccounts") },
        ...accounts.options.map(({ id, label }) => ({ value: id, label })),
      ]
    : [];
  const narrowed = hiddenFilterCount(filter) + (type === "all" ? 0 : 1);
  const nothingAtAll = transactions.length === 0 && planned.length === 0;
  const money = (value: number) => (hidden ? MASK : format(value));

  function clearFilters() {
    setType("all");
    setCategory(ALL);
    setAccount(ALL);
    setSearch("");
  }

  const top = !journal ? null : (
    <View className="gap-5">
      {inbox.length > 0 ? (
        <Bleed>
          <PageAction
            label={t("ledger.needsCategory", { count: inbox.length })}
            onPress={() => setInboxChoice(true)}
          />
        </Bleed>
      ) : (
        <>
          <ConnectBankInvite surface="ledger" bank={bank} />
          {/* No line has come in yet, from a bank or a statement. */}
          {journal.feedShown ? null : <ImportInvite />}
        </>
      )}
      <SwallowedRecovery count={journal.swallowed} />

      {toConfirm > 0 ? (
        <Press
          feel="row"
          accessibilityRole="link"
          onPress={() => {
            // Mois asks on the month in progress, and shares its month with
            // this screen.
            const now = getCurrentMonth();
            month.choice.onChange(now.year, now.month);
            router.navigate("/" as Href);
          }}
          className="min-h-11 flex-row items-center gap-3"
        >
          <Text className="min-w-0 flex-1 font-medium">
            {t("mix.toConfirm", { count: toConfirm })}
          </Text>
          <Ionicons
            name="arrow-forward"
            size={ICON.md}
            color={colors.foreground}
          />
        </Press>
      ) : null}

      {nothingAtAll ? null : (
        <>
          <View className="flex-row items-center gap-2">
            <View className="h-14 min-w-0 flex-1 flex-row items-center gap-3 rounded-full bg-well pl-5 pr-3">
              <Ionicons
                name="search"
                size={ICON.md}
                color={colors.mutedForeground}
              />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t("mix.searchHint")}
                placeholderTextColor={colors.mutedForeground}
                accessibilityLabel={t("ledger.searchLabel")}
                returnKeyType="search"
                style={FIELD_TEXT}
                className="h-14 min-w-0 flex-1 py-0 text-foreground"
              />
              {search ? (
                <Press
                  accessibilityRole="button"
                  accessibilityLabel={t("ledger.clearSearch")}
                  hitSlop={6}
                  onPress={() => setSearch("")}
                  className="h-8 w-8 items-center justify-center"
                >
                  <Ionicons
                    name="close-circle"
                    size={ICON.md}
                    color={colors.mutedForeground}
                  />
                </Press>
              ) : null}
            </View>
            <Press
              accessibilityRole="button"
              accessibilityLabel={t("ledger.optionsToggle")}
              accessibilityHint={
                narrowed > 0
                  ? t("ledger.filtersOn", { count: narrowed })
                  : undefined
              }
              onPress={() => setFiltering(true)}
              className="h-14 w-14 items-center justify-center rounded-full"
              style={{
                backgroundColor:
                  narrowed > 0 ? colors.foreground : PHONE_PALETTE.raised,
              }}
            >
              <Ionicons
                name="options"
                size={ICON.lg}
                color={narrowed > 0 ? colors.background : colors.foreground}
              />
            </Press>
          </View>

          {/* Past or still to come, when the month has both. */}
          {transactions.length > 0 && planned.length > 0 ? (
            <SegmentedControl
              label={t("ledger.showWhen")}
              value={showing}
              onChange={setTime}
              segments={[
                { value: "past", label: t("ledger.showPast") },
                { value: "upcoming", label: t("ledger.showUpcoming") },
              ]}
            />
          ) : null}

          {/* What the filters keep, and what it adds up to. */}
          {shownCount !== totalCount ? (
            <View className="flex-row items-center gap-4">
              <View className="min-w-0 flex-1">
                <Text className="font-medium">
                  {t("ledger.shownOfTotal", {
                    count: shownCount,
                    total: totalCount,
                  })}
                </Text>
                <Text variant="muted">
                  {[
                    view.totals.income > 0
                      ? t("calendarView.pulseIn", {
                          amount: money(view.totals.income),
                        })
                      : null,
                    shownOut(view.totals) > 0
                      ? t("calendarView.pulseOut", {
                          amount: money(shownOut(view.totals)),
                        })
                      : null,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </Text>
              </View>
              <Button
                label={t("mix.clear")}
                variant="secondary"
                size="sm"
                onPress={clearFilters}
              />
            </View>
          ) : null}

          {picked ? (
            <View className="flex-row gap-2">
              <Button
                label={
                  selectAllState(visibleIds, selected) === "all"
                    ? t("ledger.clearAll")
                    : t("ledger.selectAll")
                }
                variant="secondary"
                size="sm"
                onPress={() => setPicked(toggleSelectAll(visibleIds, selected))}
              />
              <Button
                label={t("ledger.selectDone")}
                variant="secondary"
                size="sm"
                onPress={() => setPicked(null)}
              />
            </View>
          ) : null}

          <SkippedEntries skipped={journal.skipped} />
        </>
      )}
    </View>
  );

  return (
    <JournalScreen month={month.choice} figure={month.figure}>
      <RowsProvider enabled={picked === null}>
        <ScreenList
          top={top}
          refresh={month.refresh}
          data={items}
          // The order is in the key so that turning it over deals the rows
          // again: each mounts anew and fades in, rather than the list
          // jumping to its new order under the thumb.
          keyExtractor={(item) => `${order}:${item.key}`}
          initialNumToRender={14}
          ListEmptyComponent={
            <View style={{ paddingHorizontal: PAGE.gutter, paddingTop: 24 }}>
              {month.error ? (
                <ScreenError message={month.error} onRetry={month.retry} />
              ) : !journal ? (
                <ScreenSkeleton rows={6} />
              ) : nothingAtAll ? (
                <EmptyState
                  title={t("ledger.fillThisMonth")}
                  description={t("ledger.emptyBody")}
                >
                  <Button
                    label={t("ledger.addTransaction")}
                    onPress={openAdd}
                  />
                </EmptyState>
              ) : (
                <EmptyState
                  title={t("ledger.noMatchTitle")}
                  description={t("ledger.noMatchBody")}
                >
                  <Button
                    label={t("ledger.clearFilters")}
                    variant="secondary"
                    onPress={clearFilters}
                  />
                </EmptyState>
              )}
            </View>
          }
          ListFooterComponent={
            <EveryMonthResults
              query={search}
              year={month.choice.year}
              month={month.choice.month}
              // Its month, opened, keeps the words, so the row is found there
              // in its place.
              onOpenMonth={month.choice.onChange}
            />
          }
          renderItem={({ item }) => {
            switch (item.kind) {
              case "day":
                return (
                  <PageHeading
                    surface={PHONE_PALETTE.sheet}
                    label={item.label}
                    amount={item.amount}
                  />
                );
              case "planned":
                return (
                  <FadeIn>
                    <PlannedRow
                      occurrence={item.occurrence}
                      dated={false}
                      disabled={picked !== null}
                      onPress={() => setOpenPlanned(item.occurrence)}
                    />
                  </FadeIn>
                );
              case "tx": {
                const { tx } = item;
                return (
                  <FadeIn>
                    <EntryRow
                      tx={tx}
                      state={month.states.get(tx.id)}
                      accounts={accounts}
                      picking={
                        picked
                          ? {
                              picked: selected.has(tx.id),
                              toggle: () =>
                                setPicked(toggleSelected(selected, tx.id)),
                            }
                          : null
                      }
                      onEdit={() => setEditing(tx)}
                      onRemove={() => void month.remove([tx.id])}
                      onLongPress={() => setPicked(new Set([tx.id]))}
                    />
                  </FadeIn>
                );
              }
            }
          }}
        />
      </RowsProvider>

      <FiltersSheet
        open={filtering}
        onClose={() => setFiltering(false)}
        count={shownCount}
        type={type}
        onType={setType}
        categories={categories}
        category={category}
        onCategory={setCategory}
        accounts={accountOptions}
        account={account}
        onAccount={setAccount}
        order={showing === "past" ? order : null}
        onOrder={setOrder}
        onSelect={
          visibleIds.length > 0
            ? () => {
                setFiltering(false);
                setPicked(NONE);
              }
            : null
        }
        onImport={() => {
          setFiltering(false);
          router.push("/import" as Href);
        }}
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

      <SelectionBar
        summary={summarizeSelection(transactions, selected)}
        pending={month.pending}
        onCancel={() => setPicked(null)}
        onDelete={() =>
          void month.remove(selected).then((done) => done && setPicked(null))
        }
        categories={journal?.categories ?? []}
        planMove={(categoryId) => month.planMove(selected, categoryId)}
        onMove={(categoryId) =>
          void month
            .move(selected, categoryId)
            .then((done) => done && setPicked(null))
        }
      />

      <PlannedOccurrenceSheet
        occurrence={openPlanned}
        onClose={() => setOpenPlanned(null)}
      />

      <BankInboxSheet
        open={reviewing}
        onOpenChange={setInboxChoice}
        items={inbox}
        categories={journal?.categories ?? []}
        recentCategoryIds={month.recent}
      />
    </JournalScreen>
  );

  // Today while reading this month; the month's first day while reading
  // another, so an entry added from there lands in the month on screen.
  function openAdd() {
    const now = getCurrentMonth();
    const { year, month: shownMonth } = month.choice;
    quickAdd?.open({
      date:
        now.year === year && now.month === shownMonth
          ? undefined
          : `${year}-${String(shownMonth).padStart(2, "0")}-01`,
    });
  }
}

/** Everything that left, whatever it left for. */
function shownOut(totals: {
  expense: number;
  savings: number;
  investment: number;
}): number {
  return totals.expense + totals.savings + totals.investment;
}
