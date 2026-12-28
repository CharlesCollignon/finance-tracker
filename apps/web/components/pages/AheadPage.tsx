"use client";

import { useMemo, useState } from "react";
import {
  TRAJECTORY_YEARS,
  type TrajectoryYears,
} from "@finance/core/history/plan-accounts";
import {
  historyMonthLabel,
  taxAtHorizon,
} from "@finance/core/history/plan-figures";
import { todayIsoLocal } from "@finance/core/constants";
import {
  distinctNote,
  formatRecurrenceSchedule,
} from "@finance/core/recurrence";
import {
  rollUpRecurring,
  type RecurringRollup,
} from "@finance/core/recurring-rollup";
import type { RecurringTemplateWithCategory } from "@finance/core/types/database";
import { CategoryIcon } from "@/components/finance/CategoryIcon";
import {
  saveTrajectorySettings,
  usePlanEdits,
  useTrajectorySettings,
} from "@/components/finance/plan/plan-storage";
import { ProgressionCard } from "@/components/finance/plan/ProgressionCard";
import { TrajectoryChart } from "@/components/finance/plan/TrajectoryChart";
import {
  usePlanReplay,
  type PlanReplay,
} from "@/components/finance/plan/use-plan-replay";
import { RecurringForm } from "@/components/finance/RecurringForm";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import { LeftEachMonth } from "@/components/pages/LeftEachMonth";
import {
  Fact,
  PageColumns,
  PageFigure,
  PageLine,
  PageLinks,
  SheetHeading,
  SheetRow,
  useWhole,
} from "@/components/pages/parts";
import { Switch } from "@/components/ui/Switch";
import { useLocale, useT } from "@/lib/locale-context";
import type { PlanBase, PlanWealth } from "@/lib/queries/plan";
import type { RecurringData } from "@/lib/queries/recurring";
import { useFormatCurrency } from "@/lib/use-currency";
import { useSettled } from "@/lib/use-settled";
import { cn } from "@/lib/utils";

/** Income first: it is what the other three are paid from. */
const KINDS = ["income", "expense", "savings", "investment"] as const;

const KIND_KEYS = {
  income: "allocation.income",
  expense: "allocation.expenses",
  savings: "allocation.savings",
  investment: "allocation.investments",
} as const;

interface PlanLoad {
  base: PlanBase;
  /** The investment accounts at market prices, streaming in after the rest. */
  wealth: Promise<PlanWealth | null>;
}

/**
 * « Demain »: where the accounts could go, read along the line year by year,
 * and beside it what makes it: what is left each month, where the rest goes,
 * and every recurring entry.
 *
 * Under « Commun » there is no Plan, which stays a person's: the page's
 * figure is what is left each month.
 */
export function AheadPage({
  recurring,
  plan,
}: {
  recurring: RecurringData;
  plan: PlanLoad | null;
}) {
  const debited = useMemo(
    () => new Set(recurring.debited),
    [recurring.debited],
  );
  const rollup = useMemo(
    () => rollUpRecurring(recurring.templates, { debited }),
    [recurring.templates, debited],
  );
  const sheet = (
    <AheadSheet recurring={recurring} rollup={rollup} joint={plan === null} />
  );
  return plan ? (
    <PlanAhead plan={plan} sheet={sheet} />
  ) : (
    <JointAhead left={rollup.left} sheet={sheet} />
  );
}

function JointAhead({ left, sheet }: { left: number; sheet: React.ReactNode }) {
  const t = useT();
  return (
    <PageColumns
      face={
        <>
          <AheadHead />
          <PageFigure value={left} negative={left < 0} />
          <div className="mt-2">
            <PageLine>{t("mix.leftJoint")}</PageLine>
          </div>
        </>
      }
      sheet={sheet}
    />
  );
}

function AheadHead({ children }: { children?: React.ReactNode }) {
  const t = useT();
  return (
    <div className="mb-1 flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <h1 className="text-lg font-semibold">{t("mix.ahead")}</h1>
      {children}
    </div>
  );
}

function PlanAhead({
  plan: { base, wealth },
  sheet,
}: {
  plan: PlanLoad;
  sheet: React.ReactNode;
}) {
  const { done, value } = useSettled(wealth);
  const settings = useTrajectorySettings(base.userId);
  const edits = usePlanEdits(base.userId);
  const hasProperty = (base.properties?.length ?? 0) > 0;
  const replay = usePlanReplay({
    base,
    properties: base.properties,
    wealth: value,
    edits,
    years: settings.years,
    withProperty: settings.withProperty && hasProperty,
  });

  return (
    <PageColumns
      face={
        <>
          <AheadHead>
            <YearPills
              years={settings.years}
              onYears={(years) =>
                saveTrajectorySettings(base.userId, { ...settings, years })
              }
            />
          </AheadHead>
          {done ? (
            <PlanFigure
              key={`${settings.years}-${settings.withProperty}`}
              replay={replay}
              years={settings.years}
              withProperty={hasProperty ? settings.withProperty : null}
              onWithProperty={(withProperty) =>
                saveTrajectorySettings(base.userId, {
                  ...settings,
                  withProperty,
                })
              }
            />
          ) : (
            // The figure counts the investments: none is shown before them,
            // because one that jumps when they land is one nobody trusts.
            <div aria-hidden className="flex flex-1 flex-col">
              <div className="mt-3 h-24 w-3/5 animate-pulse rounded-control bg-muted md:h-36" />
              <div className="mt-6 h-60 flex-1 animate-pulse rounded-card bg-muted md:h-72" />
            </div>
          )}
        </>
      }
      sheet={sheet}
      detail={
        done ? (
          <ProgressionCard
            milestones={replay.milestones}
            wealth={replay.wealth}
            cushion={replay.cushion}
            run={base.run}
            seen={base.milestoneSeen}
            year={base.year}
            month={base.month}
          />
        ) : null
      }
    />
  );
}

function YearPills({
  years,
  onYears,
}: {
  years: TrajectoryYears;
  onYears: (years: TrajectoryYears) => void;
}) {
  const t = useT();
  return (
    <div
      role="group"
      aria-label={t("trajectory.horizonLabel")}
      className="flex gap-1"
    >
      {TRAJECTORY_YEARS.map((each) => (
        <button
          key={each}
          type="button"
          aria-pressed={each === years}
          onClick={() => onYears(each)}
          className={cn(
            "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 text-[0.9375rem] font-semibold md:px-4",
            "transition-colors duration-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            each === years
              ? "bg-foreground text-background"
              : "hover:bg-secondary",
          )}
        >
          {/* The word only where there is room for five of them. */}
          <span className="md:hidden" aria-hidden>
            {each}
          </span>
          <span className="max-md:sr-only">
            {t("futurePlan.years", { count: each })}
          </span>
        </button>
      ))}
    </div>
  );
}

function PlanFigure({
  replay,
  years,
  withProperty,
  onWithProperty,
}: {
  replay: PlanReplay;
  years: TrajectoryYears;
  /** Whether the homes join the figure; null without one. */
  withProperty: boolean | null;
  onWithProperty: (on: boolean) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const whole = useWhole();
  const [read, setRead] = useState<number | null>(null);
  const { result, property } = replay;

  const { low, middle, high } = useMemo(() => {
    const line = (values: readonly number[]) => [
      replay.today,
      ...values.map((value, index) => value + (property?.[index + 1] ?? 0)),
    ];
    return {
      low: line(result.band.p10),
      middle: line(result.band.p50),
      high: line(result.band.p90),
    };
  }, [result, property, replay.today]);

  const homes = property?.at(-1) ?? 0;
  const end = result.end.p50 + homes;
  // What selling everything at the horizon would leave.
  const afterTax =
    end -
    taxAtHorizon({
      result,
      accounts: replay.accounts,
      envelopes: replay.envelopes,
    });

  const line =
    read === null
      ? t("mix.inYears", {
          count: years,
          low: whole(result.end.p10 + homes),
          high: whole(result.end.p90 + homes),
        })
      : read === 0
        ? t("mix.today")
        : t("mix.readAt", {
            when:
              read % 12 === 0
                ? t("trajectory.scrubYears", { count: read / 12 })
                : t("trajectory.scrubMonths", { count: read }),
            low: whole(low[read] ?? 0),
            high: whole(high[read] ?? 0),
          });

  return (
    <>
      <PageFigure
        value={Math.round(end)}
        reading={read === null ? null : (middle[read] ?? 0)}
      />
      <div className="mt-2">
        <PageLine>
          <PrivateAmount>{line}</PrivateAmount>
        </PageLine>
      </div>
      <TrajectoryChart
        low={low}
        middle={middle}
        high={high}
        active={read}
        onActive={setRead}
        label={t("trajectory.chartLabel")}
        format={whole}
        className="mt-5 h-60 min-h-60 md:h-72 lg:h-auto lg:min-h-64 lg:flex-1"
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Fact>
          <PrivateAmount>
            {t("trajectory.afterTax", { amount: whole(afterTax) })}
          </PrivateAmount>
        </Fact>
        <Fact>
          <PrivateAmount>
            {t("trajectory.worstLine", {
              month: historyMonthLabel(result.worst.start, locale),
              amount: whole(result.worst.value + homes),
            })}
          </PrivateAmount>
        </Fact>
        {withProperty !== null ? (
          <span className="flex min-h-9 items-center gap-2.5 px-1.5 text-sm font-medium">
            {t("trajectory.withProperty")}
            <Switch
              checked={withProperty}
              onChange={onWithProperty}
              label={t("trajectory.withProperty")}
            />
          </span>
        ) : null}
      </div>
      <p className="mt-4 max-w-[70ch] text-sm text-muted-foreground">
        {t("mix.history")}
      </p>
    </>
  );
}

function AheadSheet({
  recurring,
  rollup,
  joint,
}: {
  recurring: RecurringData;
  rollup: RecurringRollup;
  joint: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const today = todayIsoLocal();
  const [editing, setEditing] = useState<RecurringTemplateWithCategory | null>(
    null,
  );

  return (
    <>
      {recurring.templates.length > 0 ? (
        <LeftEachMonth rollup={rollup} className="pb-6" />
      ) : (
        <p className="pb-5 text-muted-foreground">{t("charges.emptyBody")}</p>
      )}
      <PageLinks
        links={[
          ...(joint ? [] : [{ href: "/plan", label: t("mix.planDetail") }]),
          { href: "/recurring", label: t("mix.allRecurring") },
        ]}
      />
      {KINDS.map((kind) => {
        // The app's own transfer to the broker is not an item to manage:
        // Récurrents shows it over the entries it pays for.
        const items = recurring.templates.filter(
          (item) =>
            item.categories.type === kind && item.pricing_type !== "purchases",
        );
        return items.length === 0 ? null : (
          <section key={kind}>
            <SheetHeading
              amount={`${format(rollup.byType[kind])}${t("charges.perMonthSuffix")}`}
            >
              {t(KIND_KEYS[kind])}
            </SheetHeading>
            <ul>
              {items.map((item) => {
                const note = distinctNote(
                  item.description,
                  item.categories.name,
                );
                const name = note ?? item.categories.name;
                return (
                  <SheetRow
                    key={item.id}
                    icon={
                      <CategoryIcon
                        icon={item.categories.icon}
                        className="size-11 rounded-control border-0 bg-secondary/70"
                      />
                    }
                    name={name}
                    faint={!item.active}
                    detail={[
                      note ? item.categories.name : null,
                      item.active
                        ? formatRecurrenceSchedule(item, locale, today)
                        : t("recurring.off"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                    amount={`${item.pricing_type === "shares" ? "≈" : ""}${format(Number(item.amount))}`}
                    amountClass={kind === "income" ? "text-success" : undefined}
                    label={t("charges.editNamed", { name })}
                    onOpen={() => setEditing(item)}
                    onEdit={() => setEditing(item)}
                  />
                );
              })}
            </ul>
          </section>
        );
      })}

      <RecurringForm
        categories={recurring.categories}
        properties={recurring.properties}
        template={editing}
        recordedDates={editing ? recurring.recorded[editing.id] : undefined}
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) {
            setEditing(null);
          }
        }}
      />
    </>
  );
}
