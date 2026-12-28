import { useRouter, type Href } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue } from "react-native-reanimated";
import type { PlannedOccurrence } from "@finance/core/apply-recurring";
import {
  capitalised,
  formatMonthLabel,
  formatDayMonth,
  formatShortDate,
  getCurrentMonth,
  relativeDayLabel,
} from "@finance/core/constants";
import { indexFulfilmentStates } from "@finance/core/fulfilment-state";
import { buildLedgerView } from "@finance/core/ledger-view";
import type { TransactionWithCategory } from "@finance/core/types/database";

import { BankInboxSheet } from "@/components/BankInboxSheet";
import { MonthGrid } from "@/components/MonthGrid";
import { OwnerSwitch } from "@/components/OwnerSwitch";
import { PlannedOccurrenceSheet } from "@/components/PlannedOccurrenceSheet";
import { ScreenError } from "@/components/ScreenError";
import { TransactionFormModal } from "@/components/TransactionFormModal";
import { usePlanMoney } from "@/components/plan/format";
import { Curve } from "@/components/pages/Curve";
import { MonthAsks } from "@/components/pages/MonthAsks";
import { PageFace, PageTitle } from "@/components/pages/PageFace";
import { EntryRow, PlannedRow } from "@/components/journal/rows";
import { PageSheet } from "@/components/pages/PageSheet";
import type { PageProps } from "@/components/pages/Pager";
import {
  PageAction,
  PageHeading,
  PagePill,
  PageTiles,
} from "@/components/pages/parts";
import { usePull } from "@/components/pages/usePull";
import { useDeletedToast } from "@/hooks/useDeletedToast";
import { useRefreshable } from "@/hooks/useRefreshable";
import { gatherHomeMonth } from "@/lib/home-data";
import { monthLine } from "@/lib/month-line";
import {
  JOURNAL_READS,
  plannedIn,
  readJournalMonth,
  recentCategories,
} from "@/lib/journal-data";
import { deleteTransactions } from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useScreenMonth } from "@/providers/MonthProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePages } from "@/providers/PagesProvider";
import { useToast } from "@/providers/ToastProvider";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PAGE, sheetPlaces } from "@/theme/pages";

/** How many of the month's entries to come show before « N de plus ». */
const TO_COME_SHOWN = 4;

type Item =
  | { kind: "heading"; key: string; label: string; amount: string | null }
  | { kind: "tx"; key: string; tx: TransactionWithCategory }
  | { kind: "planned"; key: string; occurrence: PlannedOccurrence }
  | { kind: "more"; key: string; count: number };

/**
 * « Mois »: what is on the account, where the month ends, and the line
 * between, read under the finger. Its sheet holds what waits for an answer,
 * what is still to come, and the Journal day by day.
 *
 * It opens on the month in progress; another is one press of its name.
 */
export function MonthPage({ width, height, top, active }: PageProps) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const format = useFormatCurrency();
  const { whole, shown } = usePlanMoney();
  const { toast } = useToast();
  const toastDeleted = useDeletedToast();
  const colors = PHONE_PALETTE;
  // Whose month: the person's, or their space's under « Commun ».
  const { ownerId, space, joint, myShare } = useOwner();
  const withShare = space && !joint ? myShare : null;
  const { year, month, setMonth } = useScreenMonth();
  const { setOnAccount } = usePages();

  const home = useRefreshable(
    async () =>
      ownerId
        ? {
            ownerId,
            month: await gatherHomeMonth(ownerId, year, month, locale, withShare),
          }
        : null,
    [ownerId, year, month, locale, withShare],
  );
  const journal = useRefreshable(
    async () =>
      ownerId ? await readJournalMonth(ownerId, year, month, locale) : null,
    [ownerId, year, month, locale],
    { reads: JOURNAL_READS },
  );

  const data = home.data?.month ?? null;
  const readFor = home.data?.ownerId ?? null;
  const now = getCurrentMonth();
  const away = now.year !== year || now.month !== month;

  // Patrimoine counts the figure this page shows, today's.
  const balance = data?.balance ?? null;
  const today = balance?.period === "current" ? balance : null;
  const onAccount = today && today.basis === "balance" ? today.today : null;
  useEffect(() => {
    if (readFor && today) {
      setOnAccount({ ownerId: readFor, amount: onAccount });
    }
  }, [readFor, today, onAccount, setOnAccount]);
  useEffect(() => {
    if (home.error && ownerId) {
      setOnAccount({ ownerId, amount: null });
    }
  }, [home.error, ownerId, setOnAccount]);

  /* --------------------------------------------------------- the figure */

  const points = useMemo(() => balance?.points ?? [], [balance]);
  const values = useMemo(() => points.map((point) => point.value), [points]);
  const [read, setRead] = useState<number | null>(null);
  const under = read === null ? null : (points[read] ?? null);
  const known = points.reduce(
    (last, point, index) => (point.planned ? last : index),
    -1,
  );
  const lastDay = points.at(-1)?.date ?? null;

  const line = balance
    ? monthLine({ balance, under, t, locale, format: shown })
    : "";

  /* ----------------------------------------------------------- the list */

  const entries = journal.data;
  const stale =
    entries !== null && (entries.year !== year || entries.month !== month);
  const transactions = useMemo(() => entries?.transactions ?? [], [entries]);
  const planned = useMemo(() => (entries ? plannedIn(entries) : []), [entries]);
  const states = useMemo(
    () =>
      indexFulfilmentStates(
        (entries?.proposals ?? []).map((proposal) => proposal.transactionId),
        entries?.confirmed ?? new Set<string>(),
      ),
    [entries],
  );
  const [allToCome, setAllToCome] = useState(false);

  const items = useMemo((): Item[] => {
    const signed = (value: number) =>
      `${value >= 0 ? "+" : "−"}${format(Math.abs(value))}`;
    const list: Item[] = [];
    if (planned.length > 0) {
      const soonest = [...planned].sort((left, right) =>
        left.occurredOn.localeCompare(right.occurredOn),
      );
      const end = soonest.at(-1)!.occurredOn;
      const first = allToCome ? soonest : soonest.slice(0, TO_COME_SHOWN);
      list.push({
        kind: "heading",
        key: "to-come",
        label: t("mix.untilTheEnd", {
          date: formatDayMonth(lastDay ?? end, locale),
        }),
        amount: null,
      });
      for (const occurrence of first) {
        list.push({
          kind: "planned",
          key: `planned:${occurrence.key}`,
          occurrence,
        });
      }
      if (soonest.length > TO_COME_SHOWN) {
        list.push({
          kind: "more",
          key: "more",
          count: allToCome ? 0 : soonest.length - TO_COME_SHOWN,
        });
      }
    }
    const { days } = buildLedgerView({
      transactions,
      planned: [],
      filter: { type: "all", categoryId: "all", query: "" },
      time: "past",
      order: "newest",
    });
    for (const day of days) {
      list.push({
        kind: "heading",
        key: `day:${day.date}`,
        label: relativeDayLabel(day.date, formatShortDate, locale),
        // Only when it adds something: with one row it repeated it.
        amount: day.rows.length > 1 ? signed(day.net) : null,
      });
      for (const tx of day.rows) {
        list.push({ kind: "tx", key: tx.id, tx });
      }
    }
    return list;
  }, [planned, transactions, allToCome, format, lastDay, locale, t]);

  const [editing, setEditing] = useState<TransactionWithCategory | null>(null);
  const [openPlanned, setOpenPlanned] = useState<PlannedOccurrence | null>(
    null,
  );
  const [reviewing, setReviewing] = useState(false);
  const [picking, setPicking] = useState(false);
  const recent = useMemo(() => recentCategories(transactions), [transactions]);
  const inbox = entries?.inbox ?? [];

  const remove = useCallback(
    async (tx: TransactionWithCategory) => {
      const result = await deleteTransactions([tx.id]);
      if (!result.success) {
        toast(result.error, "error");
        return;
      }
      toastDeleted(t("ledger.deleted", { count: result.deleted }), result.undo);
    },
    [t, toast, toastDeleted],
  );

  /* ---------------------------------------------------------- the sheet */

  const progress = useSharedValue(0);
  const { restY, raisedY, graph } = sheetPlaces(height, top);
  const { raised, raise, rest, pan, scroll, listRef, onScroll } = usePull({
    progress,
    span: restY - raisedY,
    active,
  });
  const to = (href: string) => () => router.push(href as Href);

  return (
    <View className="absolute inset-0" pointerEvents="box-none">
      <PageFace
        surface={colors.month}
        progress={progress}
        raised={raised}
        top={top}
        width={width}
        title={
          <>
            <PageTitle
              label={capitalised(formatMonthLabel(year, month, locale))}
              ink={colors.month.ink}
              hint={t("common.pickAMonth")}
              onPress={() => setPicking(true)}
            />
            {away ? (
              <PagePill
                label={t("common.thisMonth")}
                surface={colors.month}
                onPress={() => setMonth(now.year, now.month)}
              />
            ) : (
              <OwnerSwitch surface={colors.month} marks />
            )}
          </>
        }
        value={balance ? (balance.today ?? balance.end) : null}
        reading={under?.value ?? null}
        format={whole}
        line={line}
      >
        <Curve
          values={values}
          known={known}
          width={width}
          height={graph}
          ink={colors.month.ink}
          active={read}
          onActive={setRead}
          label={t("mix.curveLabel")}
          reading={
            under
              ? `${line}, ${shown(under.value)}`
              : `${shown(balance?.today ?? balance?.end ?? 0)}. ${line}`
          }
        />
      </PageFace>

      <PageSheet
        pan={pan}
        raised={raised}
        onRaise={raise}
        onRest={rest}
        progress={progress}
        restY={restY}
        raisedY={raisedY}
        height={height}
      >
        <GestureDetector gesture={scroll}>
          <Animated.FlatList
            ref={listRef}
            onScroll={onScroll}
            scrollEventThrottle={16}
            scrollEnabled={raised}
            overScrollMode="never"
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            data={stale ? [] : items}
            keyExtractor={(item: Item) => item.key}
            initialNumToRender={12}
            contentContainerStyle={{ paddingBottom: 32 }}
            ListHeaderComponent={
              <View>
                {inbox.length > 0 ? (
                  <View style={{ paddingBottom: 12 }}>
                    <PageAction
                      label={t("ledger.needsCategory", { count: inbox.length })}
                      onPress={() => setReviewing(true)}
                    />
                  </View>
                ) : null}
                <PageTiles
                  ground={colors.raised}
                  ink={colors.sheet.ink}
                  tiles={[
                    {
                      icon: "calendar-outline",
                      label: t("nav.ledgerCalendar"),
                      onPress: to("/calendar"),
                    },
                    {
                      icon: "pie-chart-outline",
                      label: t("mix.tileCategories"),
                      spoken: t("nav.ledgerByCategory"),
                      onPress: to("/history"),
                    },
                    {
                      icon: "stats-chart-outline",
                      label: t("mix.tileDetail"),
                      spoken: t("mix.monthDetail"),
                      onPress: to("/month"),
                    },
                    {
                      icon: "search",
                      label: t("mix.search"),
                      onPress: to("/transactions"),
                    },
                  ]}
                />
                <MonthAsks data={data} />
                {home.error && !data ? (
                  <View style={{ paddingHorizontal: PAGE.gutter }}>
                    <ScreenError message={home.error} onRetry={home.onRefresh} />
                  </View>
                ) : null}
              </View>
            }
            ListEmptyComponent={
              entries && !stale ? (
                <PageHeading
                  surface={colors.sheet}
                  label={t("mix.nothingYet")}
                />
              ) : null
            }
            renderItem={({ item }: { item: Item }) => {
              switch (item.kind) {
                case "heading":
                  return (
                    <PageHeading
                      surface={colors.sheet}
                      label={item.label}
                      amount={item.amount}
                    />
                  );
                case "more":
                  return (
                    <View
                      style={{
                        paddingHorizontal: PAGE.gutter,
                        alignItems: "flex-start",
                      }}
                    >
                      <PagePill
                        label={
                          item.count > 0
                            ? t("mix.seeAll", { count: item.count })
                            : t("mix.seeLess")
                        }
                        surface={colors.sheet}
                        onPress={() => setAllToCome((all) => !all)}
                      />
                    </View>
                  );
                case "planned":
                  return (
                    <PlannedRow
                      occurrence={item.occurrence}
                      onPress={() => setOpenPlanned(item.occurrence)}
                    />
                  );
                case "tx":
                  return (
                    <EntryRow
                      tx={item.tx}
                      state={states.get(item.tx.id)}
                      accounts={entries?.accounts}
                      onEdit={() => setEditing(item.tx)}
                      onRemove={() => void remove(item.tx)}
                    />
                  );
              }
            }}
          />
        </GestureDetector>
      </PageSheet>

      <MonthGrid
        open={picking}
        year={year}
        month={month}
        onClose={() => setPicking(false)}
        onPick={(nextYear, nextMonth) => {
          setPicking(false);
          setMonth(nextYear, nextMonth);
        }}
      />
      {editing ? (
        <TransactionFormModal
          open
          onClose={() => setEditing(null)}
          categories={entries?.categories ?? []}
          transaction={editing}
          recentCategoryIds={recent}
        />
      ) : null}
      <PlannedOccurrenceSheet
        occurrence={openPlanned}
        onClose={() => setOpenPlanned(null)}
      />
      <BankInboxSheet
        open={reviewing}
        onOpenChange={setReviewing}
        items={inbox}
        categories={entries?.categories ?? []}
        recentCategoryIds={recent}
      />
    </View>
  );
}
