import { useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { getMonthBounds, todayIsoLocal } from "@finance/core/constants";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { BalanceBetweenCard } from "@/components/bearing/BalanceBetweenCard";
import { DcaStrip } from "@/components/bearing/DcaStrip";
import { MomentumCard } from "@/components/bearing/MomentumCard";
import { MonthFigures } from "@/components/bearing/MonthFigures";
import { SpentCard } from "@/components/bearing/SpentCard";
import { TrustCard } from "@/components/bearing/TrustCard";
import { WeeklyRecapCard } from "@/components/bearing/WeeklyRecapCard";
import { WhereItWentCard } from "@/components/bearing/WhereItWentCard";
import { MonthArrows, MonthHeading } from "@/components/journal/JournalScreen";
import { MonthRead } from "@/components/MonthRead";
import { Curve } from "@/components/pages/Curve";
import { usePlanMoney } from "@/components/plan/format";
import { ScreenError } from "@/components/ScreenError";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import {
  gatherHomeMonth,
  gatherHomeRead,
  gatherHomeRecap,
} from "@/lib/home-data";
import { monthLine } from "@/lib/month-line";
import { getSpaceBalance } from "@/lib/queries";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useScreenMonth } from "@/providers/MonthProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { PAGE } from "@/theme/pages";

/** The line on the head, a little lower than on « Mois ». */
const CURVE = 132;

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
  const { whole, shown } = usePlanMoney();
  const { width } = useWindowDimensions();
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
  const { data: written, reload: reloadRead } = useRefreshable(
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

  const stale = data !== null && (data.year !== year || data.month !== month);
  const period = data?.balance.period;
  const current = period === "current";

  // Only what has something in it: a first visit shows the setup card, not
  // a row of zeros.
  const hasSpentBefore =
    data !== null &&
    (data.spent.total > 0 || data.spent.trend.some((entry) => entry.total > 0));

  /* ------------------------------------------------- the head's figure */

  const balance = data && !stale ? data.balance : null;
  const points = useMemo(() => balance?.points ?? [], [balance]);
  const values = useMemo(() => points.map((point) => point.value), [points]);
  const known = points.reduce(
    (last, point, index) => (point.planned ? last : index),
    -1,
  );
  const outflows = useMemo(
    () => new Map((data?.outflows ?? []).map((day) => [day.date, day])),
    [data],
  );
  const [read, setRead] = useState<number | null>(null);
  const under = read === null ? null : (points[read] ?? null);
  const left = under ? outflows.get(under.date) : undefined;
  const line = balance
    ? [
        monthLine({ balance, under, t, locale, format: shown }),
        // What that day took out, under the day: the sum, then who.
        left
          ? `−${shown(left.total)}, ${left.items.map((item) => item.name).join(", ")}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : undefined;
  const choice = { year, month, onChange: setMonth };

  return (
    <Screen
      tone="month"
      shared
      title={t("mix.monthDetail")}
      heading={<MonthHeading {...choice} />}
      figure={{
        value: balance ? (balance.today ?? balance.end) : null,
        format: whole,
        reading: under?.value ?? null,
        line,
        aside: <MonthArrows {...choice} />,
      }}
      under={
        <View style={{ height: CURVE, marginHorizontal: -PAGE.gutter }}>
          <Curve
            values={values}
            known={known}
            marks={points.flatMap((point, index) =>
              outflows.has(point.date) ? [index] : [],
            )}
            width={width}
            height={CURVE}
            ink={PHONE_PALETTE.month.ink}
            active={read}
            onActive={setRead}
            label={t("mix.curveLabel")}
            reading={`${shown(under?.value ?? balance?.today ?? balance?.end ?? 0)}. ${line ?? ""}`}
          />
        </View>
      }
    >
      <ScreenBody gap={40} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {data ? (
          // The month before stays, faint, while this one is read.
          <View style={{ gap: 40, opacity: stale ? 0.4 : 1 }}>
            {data.empty ? (
              <Text variant="muted" className="text-base">
                {t("mix.nothingYet")}
              </Text>
            ) : (
              <MonthFigures data={data} />
            )}
            {/* The transfer to the broker the DCAs need. */}
            {data.dca ? (
              <DcaStrip month={data.dca} proposal={data.dcaProposal} />
            ) : null}
            {/* The week is this month's to recap, not a month browsed to. */}
            {current && recap ? (
              <WeeklyRecapCard key={recap.weekOf} recap={recap} />
            ) : null}
            {hasSpentBefore && period !== "future" ? (
              <SpentCard data={data} />
            ) : null}
            {data.spending.total > 0 ? <WhereItWentCard data={data} /> : null}
            {joint && spaceBalance ? (
              <BalanceBetweenCard balance={spaceBalance} />
            ) : null}
            {current ? (
              <MomentumCard data={data} askedAt={closeAskedAt} />
            ) : null}
            {/* What the figures above rest on. Not on a first visit, which
                has none. */}
            {!data.empty && data.trust.length > 0 ? (
              <TrustCard signals={data.trust} />
            ) : null}
            {written &&
            !stale &&
            written.year === year &&
            written.month === month ? (
              <MonthRead
                year={year}
                month={month}
                monthLabel={written.monthLabel}
                read={written.read}
                freshness={written.freshness}
                facts={written.facts}
                readFacts={written.readFacts}
                readLocale={written.readLocale}
                writesLeft={written.writesLeft}
                writable={written.writer.writable}
                account={written.writer.account}
                writerBrand={written.writer.name}
                readModel={written.readModel}
                onWritten={() => {
                  void reloadRead();
                }}
              />
            ) : null}
          </View>
        ) : error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : (
          <ScreenSkeleton rows={6} />
        )}
      </ScreenBody>
    </Screen>
  );
}
