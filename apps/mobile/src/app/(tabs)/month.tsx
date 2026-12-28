import { RefreshControl, ScrollView, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

import { getMonthBounds, todayIsoLocal } from "@finance/core/constants";

import { MonthPicker } from "@/components/MonthPicker";
import { MonthRead } from "@/components/MonthRead";
import { BalanceBetweenCard } from "@/components/bearing/BalanceBetweenCard";
import { BalanceCard } from "@/components/bearing/BalanceCard";
import { MomentumCard } from "@/components/bearing/MomentumCard";
import { SpentCard } from "@/components/bearing/SpentCard";
import { TrustCard } from "@/components/bearing/TrustCard";
import { UpcomingCard } from "@/components/bearing/UpcomingCard";
import { WhereItWentCard } from "@/components/bearing/WhereItWentCard";
import { WeeklyRecapCard } from "@/components/bearing/WeeklyRecapCard";
import { FadeIn } from "@/components/motion/FadeIn";
import { Screen } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ScreenError } from "@/components/ScreenError";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getSpaceBalance } from "@/lib/queries";
import {
  gatherHomeMonth,
  gatherHomeRead,
  gatherHomeRecap,
} from "@/lib/home-data";
import { useAuth } from "@/providers/AuthProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useTabBarClearance } from "@/theme/chrome";
import { useThemeColors } from "@/theme/useThemeColors";
import { useScreenMonth } from "@/providers/MonthProvider";
import { cardFrame } from "@/theme/design-blocks";
import { HomeStack } from "@/components/bearing/card-parts";

/**
 * « Le mois en détail »: the month's balance with everything around it, and
 * what it went on. It was Le point, the app's first screen, until December
 * 2026: « Mois » now shows the balance, and asks what waits on an answer, so
 * this one keeps the cards that explain the figures.
 *
 * Each is there only when it has something to say. A month that has ended
 * tells what it did; one ahead tells what its recurring entries call for;
 * the month in progress tells both, joined at today.
 */
export default function MonthDetailScreen() {
  const { user } = useAuth();
  // Whose month: the person's, or their space's under « Commun ».
  const { ownerId, space, joint, myShare } = useOwner();
  // « Avec ma part du commun »: offered to someone in a space, under « Moi ».
  const withShare = space && !joint ? myShare : null;
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const bottom = useTabBarClearance();
  // Shared with the Journal and its calendar, so changing screen keeps the month.
  const { year, month, setMonth } = useScreenMonth();
  // « Faire le bilan » from the attention row, stamped so each ask opens it.
  const params = useLocalSearchParams<{ close?: string; at?: string }>();
  const closeAskedAt = params.close === "1" ? params.at : undefined;

  const { data, error, refreshing, onRefresh, onRefreshAll } = useRefreshable(
    async () =>
      ownerId
        ? await gatherHomeMonth(ownerId, year, month, locale, withShare)
        : null,
    [ownerId, year, month, locale, withShare],
  );

  // A month ahead has nothing to read yet: nothing has happened in it.
  const readable = getMonthBounds(year, month).start <= todayIsoLocal();
  // Apart from the month, and after it: the read's fact pack is the slowest
  // thing the screen asks for, and the balance should not wait on it.
  const { data: read, reload: reloadRead } = useRefreshable(
    async () =>
      user && ownerId && readable
        ? await gatherHomeRead(ownerId, year, month, locale, user.id)
        : null,
    [user?.id, ownerId, year, month, locale, readable],
  );

  // The week's recap: its own load too, and nothing on most days.
  const { data: recap } = useRefreshable(
    async () => (ownerId ? await gatherHomeRecap(ownerId, locale) : null),
    [ownerId, locale],
    { reads: ["transactions", "templates", "bank", "preferences"] },
  );

  // « Équilibre », under « Commun »: what each partner put into the joint
  // account this month, against their part of what it spent (078). Read
  // apart, like the recap: the balance should not wait on it.
  const { data: spaceBalance } = useRefreshable(
    async () =>
      joint && space
        ? await getSpaceBalance(
            space,
            getMonthBounds(year, month).start,
            getMonthBounds(year, month).end,
          ).catch(() => null)
        : null,
    [joint, space?.id, year, month],
    { reads: ["transactions", "preferences"] },
  );

  // Kept on screen while the next month loads, dimmed, so the picker does not
  // flash the screen empty on every step.
  const stale = data !== null && (data.year !== year || data.month !== month);
  const period = data?.balance.period;
  const current = period === "current";
  const past = period === "past";

  // Only what has something in it: a first visit shows the setup card, not
  // a row of zeros.
  const hasSpentBefore =
    data !== null &&
    (data.spent.total > 0 || data.spent.trend.some((entry) => entry.total > 0));

  return (
    <Screen title={t("mix.monthDetail")} className="px-4 py-0" shared>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefreshAll}
            tintColor={colors.mutedForeground}
          />
        }
        contentContainerClassName="gap-4"
        contentContainerStyle={{ paddingTop: 16, paddingBottom: bottom }}
        showsVerticalScrollIndicator={false}
      >
        <MonthPicker prominent year={year} month={month} onChange={setMonth} />

        {data ? (
          <HomeStack
            // Replayed per month: a new month is a new set of figures arriving.
            key={`${data.year}-${data.month}`}
            style={stale ? { opacity: 0.5 } : undefined}
          >
            {!data.empty ? (
              <FadeIn>
                <BalanceCard data={data} />
              </FadeIn>
            ) : null}

            {/* The week is this month's to recap, not a month browsed to. */}
            {current && recap ? (
              <WeeklyRecapCard key={recap.weekOf} recap={recap} />
            ) : null}

            {hasSpentBefore && period !== "future" ? (
              <FadeIn>
                <SpentCard data={data} />
              </FadeIn>
            ) : null}

            {joint && spaceBalance ? (
              <FadeIn>
                <BalanceBetweenCard balance={spaceBalance} />
              </FadeIn>
            ) : null}

            {!past && data.upcoming && data.recurring ? (
              <FadeIn>
                <UpcomingCard data={data} />
              </FadeIn>
            ) : null}

            {current &&
            (data.run !== null ||
              data.invested !== null ||
              (data.close?.overview.next ?? null) !== null) ? (
              <FadeIn>
                <MomentumCard data={data} askedAt={closeAskedAt} />
              </FadeIn>
            ) : null}

            {/* What the figures above rest on: the lines, the charges, the
                review, the close. Not on a first visit, which has none. */}
            {!data.empty && data.trust.length > 0 ? (
              <FadeIn>
                <TrustCard signals={data.trust} />
              </FadeIn>
            ) : null}

            {data.spending.total > 0 ? (
              <FadeIn>
                <WhereItWentCard data={data} />
              </FadeIn>
            ) : null}

            {read && read.year === year && read.month === month && !stale ? (
              <FadeIn>
                <View
                  className="rounded-card border border-border bg-card/70 p-card"
                  style={cardFrame()}
                >
                  <MonthRead
                    year={year}
                    month={month}
                    monthLabel={read.monthLabel}
                    read={read.read}
                    freshness={read.freshness}
                    facts={read.facts}
                    readFacts={read.readFacts}
                    readLocale={read.readLocale}
                    writesLeft={read.writesLeft}
                    writable={read.writer.writable}
                    account={read.writer.account}
                    writerBrand={read.writer.name}
                    readModel={read.readModel}
                    onWritten={() => {
                      void reloadRead();
                    }}
                  />
                </View>
              </FadeIn>
            ) : null}
          </HomeStack>
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : (
          <ScreenSkeleton />
        )}
      </ScrollView>
    </Screen>
  );
}
