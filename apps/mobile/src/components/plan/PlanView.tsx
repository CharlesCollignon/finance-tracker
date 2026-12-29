import { useEffect, useState, type ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";

import { TRAJECTORY_YEARS } from "@finance/core/history/plan-accounts";
import {
  historyMonthLabel,
  taxAtHorizon,
} from "@finance/core/history/plan-figures";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { Curve } from "@/components/pages/Curve";
import { PageRow } from "@/components/pages/parts";
import { HeadSegments } from "@/components/ui/HeadSegments";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text } from "@/components/ui/Text";
import { ToggleRow } from "@/components/ui/ToggleRow";
import {
  loadSeenMilestone,
  saveSeenMilestone,
  type PlanBase,
} from "@/lib/plan-future-data";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { PAGE } from "@/theme/pages";

import { usePlanMoney } from "./format";
import { PlanAccounts } from "./PlanAccounts";
import { PlanProgress } from "./PlanProgress";
import { PlanSources } from "./PlanSources";
import type { usePlanData } from "./use-plan-data";
import { usePlanReplay, type PlanReplay } from "./use-plan-replay";

const CURVE = 184;

interface PlanProps {
  userId: string;
  base: PlanBase;
  plan: ReturnType<typeof usePlanData>;
  children?: ReactNode;
}

/** The Plan's screen before its figures: what it is waiting for, or why. */
export function PlanWaiting({ children }: { children?: ReactNode }) {
  const t = useT();
  const { whole } = usePlanMoney();
  return (
    <Screen
      title={t("nav.plan")}
      tone="ahead"
      figure={{ value: null, format: whole }}
    >
      <ScreenBody>{children ?? <ScreenSkeleton rows={4} />}</ScreenBody>
    </Screen>
  );
}

/** The Plan, from what it is worked out from: read, then replayed. */
export function PlanView(props: PlanProps) {
  const { base, plan } = props;
  const { settings, edits, properties } = plan;
  const replay = usePlanReplay({
    base,
    wealth: plan.wealth.data,
    edits,
    years: settings.years,
    properties: settings.withProperty ? properties : null,
  });
  return replay ? <PlanFigures {...props} replay={replay} /> : <PlanWaiting />;
}

/**
 * The Plan, once it is worked out. On the head, one figure — where the
 * middle start since 1970 leads, in today's euros — the line that goes there
 * inside the band eight starts in ten end in, and how far to look; it counts
 * to its new value when the horizon or an account changes, and a finger along
 * the line reads a month out.
 *
 * On the sheet: what that would leave after tax and the worst start, named;
 * the accounts it is made of; the milestones, the cushion and the run.
 */
function PlanFigures({
  userId,
  base,
  plan,
  replay,
  children,
}: PlanProps & { replay: PlanReplay }) {
  const t = useT();
  const locale = useLocale();
  const { width } = useWindowDimensions();
  const { whole, shown } = usePlanMoney();
  const { settings, changeSettings, edits, changeEdits, properties } = plan;
  const [read, setRead] = useState<number | null>(null);
  // The horizon the figures are for: the one chosen, a moment after it is.
  const { years, result, property, today } = replay;
  const homes = property?.at(-1) ?? 0;

  const monthly = (values: readonly number[]) => [
    today,
    ...values.map((value, index) => value + (property?.[index + 1] ?? 0)),
  ];
  const low = monthly(result.band.p10);
  const middle = monthly(result.band.p50);
  const high = monthly(result.band.p90);
  const last = middle.length - 1;

  const end = result.end.p50 + homes;
  // What selling everything at the horizon would leave.
  const afterTax =
    end -
    taxAtHorizon({
      result,
      accounts: replay.accounts,
      envelopes: replay.envelopes,
    });

  const at = Math.min(read ?? last, last);
  const between = { low: shown(low[at] ?? 0), high: shown(high[at] ?? 0) };
  const line =
    read === null
      ? t("mix.inYears", {
          count: years,
          low: shown(result.end.p10 + homes),
          high: shown(result.end.p90 + homes),
        })
      : at === 0
        ? t("mix.today")
        : at % 12 === 0
          ? t("mix.readYear", { count: at / 12, ...between })
          : t("mix.readAt", {
              when: t("trajectory.scrubMonths", { count: at }),
              ...between,
            });

  const fresh = useFreshMilestone(
    userId,
    replay.milestones.filter((each) => each.reached).at(-1)?.amount ?? 0,
  );

  return (
    <Screen
      title={t("nav.plan")}
      tone="ahead"
      figure={{
        value: Math.round(end),
        format: whole,
        reading: read === null ? null : (middle[at] ?? 0),
        line,
      }}
      under={
        <>
          <View style={{ height: CURVE, marginHorizontal: -PAGE.gutter }}>
            <Curve
              key={`${years}-${property !== null}`}
              values={middle}
              low={low}
              high={high}
              known={0}
              restAt={last}
              width={width}
              height={CURVE}
              ink={PHONE_PALETTE.ahead.ink}
              active={read === null ? null : at}
              onActive={setRead}
              label={t("trajectory.chartLabel")}
              reading={`${shown(middle[at] ?? 0)}. ${line}`}
            />
          </View>
          <HeadSegments
            label={t("trajectory.horizonLabel")}
            segments={TRAJECTORY_YEARS.map((each) => ({
              key: String(each),
              label: t("futurePlan.years", { count: each }),
              selected: each === settings.years,
              onPress: () => {
                setRead(null);
                changeSettings({ ...settings, years: each });
              },
            }))}
          />
        </>
      }
    >
      <ScreenBody
        automaticallyAdjustKeyboardInsets
        refresh={{
          refreshing: plan.base.refreshing,
          onRefresh: () => {
            plan.base.onRefreshAll();
            plan.wealth.onRefresh();
            plan.owned.onRefresh();
          },
        }}
      >
        <Section title={t("futurePlan.inYearsTitle", { count: years })} gap={6}>
          <View>
            <PageRow
              surface={PHONE_PALETTE.sheet}
              name={t("mix.afterTax")}
              amount={whole(afterTax)}
            />
            <PageRow
              surface={PHONE_PALETTE.sheet}
              name={t("mix.worstStart", {
                month: historyMonthLabel(result.worst.start, locale),
              })}
              amount={whole(result.worst.value + homes)}
            />
            {properties !== null ? (
              <ToggleRow
                label={t("trajectory.withProperty")}
                hint={t("trajectory.withPropertyHint")}
                value={settings.withProperty}
                onChange={(withProperty) =>
                  changeSettings({ ...settings, withProperty })
                }
              />
            ) : null}
          </View>
          <Text variant="muted">{t("mix.history")}</Text>
        </Section>

        <PlanAccounts
          replay={replay}
          edits={edits}
          onEdits={changeEdits}
          properties={properties}
          today={base.today}
          onGrowthKept={plan.owned.onRefresh}
        />

        <PlanProgress
          milestones={replay.milestones}
          wealth={replay.wealth}
          cushion={replay.cushion}
          run={base.run}
          fresh={fresh}
          year={base.year}
          month={base.month}
        />

        <PlanSources />

        {children}
      </ScreenBody>
    </Screen>
  );
}

/**
 * A milestone passed since the last visit, celebrated once, on whichever
 * device sees it first. A first visit records where things stand rather than
 * celebrating everything already behind the reader.
 */
function useFreshMilestone(userId: string, topReached: number): number | null {
  const locale = useLocale();
  const [fresh, setFresh] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    void loadSeenMilestone(userId).then((seen) => {
      if (cancelled) {
        return;
      }
      if (seen === null || topReached > seen) {
        void saveSeenMilestone(userId, topReached, locale);
      }
      if (seen !== null && topReached > seen) {
        setFresh(topReached);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [userId, topReached, locale]);
  return fresh;
}
