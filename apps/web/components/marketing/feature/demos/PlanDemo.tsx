"use client";

import { useMemo, useState } from "react";
import { m } from "motion/react";
import {
  TRAJECTORY_YEARS,
  type TrajectoryYears,
} from "@finance/core/history/plan-accounts";
import {
  historyMonthLabel,
  trajectoryAccountKey,
} from "@finance/core/history/plan-figures";
import { EASE_STANDARD } from "@finance/core/motion";
import { resampleSeries } from "@finance/core/year-ahead";
import { Choice, Slider } from "@/components/marketing/feature/parts";
import { Drawn } from "@/components/marketing/kit/Drawn";
import { Figure } from "@/components/marketing/kit/Figure";
import {
  between,
  heightOf,
  line,
  SPAN,
  type Point,
} from "@/components/marketing/kit/paths";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import {
  SAMPLE_MONTHLY,
  sampleTrajectory,
  type SampleMonthly,
} from "@/components/marketing/plan-sample";
import { useLocale, useT } from "@/lib/locale-context";

type Copy = LocalisedLandingCopy["demos"]["plan"];

/** Every line drawn from this many points, so one horizon bends into another. */
const POINTS = 61;
const BEND = {
  duration: 0.7,
  ease: [...EASE_STANDARD] as [number, number, number, number],
};
/** The sample's year: a horizon lands this many years after it. */
const SAMPLE_YEAR = 2026;

/** The accounts a reader can put more into, and each slider's top. */
const PAYABLE: { id: keyof SampleMonthly; max: number }[] = [
  { id: "livret_a", max: 500 },
  { id: "pea", max: 1000 },
];

/**
 * « Votre trajectoire », in the reader's hands: how far to look, and what
 * goes into the Livret A and the PEA every month. The figure counts to where
 * the middle start now ends, the curve and what eight starts in ten end in
 * bend with it, and the sample as it was stays behind, dotted. The replay is
 * the app's own (`@finance/core/history`: every start since 1970, in
 * today's euros).
 */
export function PlanDemo({ copy }: { copy: Copy }) {
  const t = useT();
  const locale = useLocale();
  const euro = useWholeCurrency();
  const [years, setYears] = useState<TrajectoryYears>(10);
  const [monthly, setMonthly] = useState<Required<SampleMonthly>>({
    ...SAMPLE_MONTHLY,
  });
  const changed = PAYABLE.some(({ id }) => monthly[id] !== SAMPLE_MONTHLY[id]);

  const before = useMemo(() => sampleTrajectory(years), [years]);
  const played = useMemo(
    () => (changed ? sampleTrajectory(years, monthly) : before),
    [years, monthly, changed, before],
  );
  const { result, today } = played;
  const gain = Math.round(result.end.p50 - before.result.end.p50);

  const shape = useMemo(() => {
    const track = (from: number, series: readonly number[]) =>
      resampleSeries([from, ...series], POINTS);
    const middle = track(today, result.band.p50);
    const low = track(today, result.band.p10);
    const high = track(today, result.band.p90);
    const was = track(before.today, before.result.band.p50);
    const y = heightOf(0, Math.max(...high, ...was) * 1.05);
    const points = (series: readonly number[]) =>
      series.map((value, index): Point => [
        (index / (POINTS - 1)) * SPAN,
        y(value),
      ]);
    return {
      band: between(points(high), points(low)),
      middle: line(points(middle)),
      was: line(points(was)),
    };
  }, [today, result, before]);

  return (
    <div className="mt-12">
      <div className="site-in">
        <div
          role="group"
          aria-label={t("trajectory.horizonLabel")}
          className="flex flex-wrap gap-2"
        >
          {TRAJECTORY_YEARS.map((each) => (
            <Choice
              key={each}
              active={each === years}
              onClick={() => setYears(each)}
            >
              {t("futurePlan.years", { count: each })}
            </Choice>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-x-14 gap-y-4">
          <div>
            <p className="site-name" aria-live="polite">
              {t("futurePlan.inYearsTitle", { count: years })}
            </p>
            <p className="site-big -ml-[0.02em] text-site-figure text-primary">
              <Figure value={result.end.p50} from={today} />
            </p>
          </div>
          <div className="grid gap-1 text-lg font-medium text-muted-foreground wide:pb-5 wide:text-xl">
            <p>{t("trajectory.medianCaption")}</p>
            <p>
              {t("trajectory.rangeLine", {
                low: euro(result.end.p10),
                high: euro(result.end.p90),
              })}
            </p>
            <p>
              {t("trajectory.worstLine", {
                month: historyMonthLabel(result.worst.start, locale),
                amount: euro(result.worst.value),
              })}
            </p>
          </div>
        </div>
      </div>

      <Drawn className="mt-6 h-56 wide:h-80">
        <svg
          aria-hidden
          viewBox={`0 0 ${SPAN} ${SPAN}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <m.path
            initial={false}
            animate={{ d: shape.band }}
            transition={BEND}
            fill="var(--primary)"
            opacity={0.2}
          />
          <m.path
            initial={false}
            animate={{ d: shape.was, opacity: changed ? 1 : 0 }}
            transition={BEND}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="1 10"
            vectorEffect="non-scaling-stroke"
          />
          <m.path
            initial={false}
            animate={{ d: shape.middle }}
            transition={BEND}
            fill="none"
            stroke="var(--primary)"
            strokeWidth={5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </Drawn>

      <div className="site-in mt-8 grid gap-10 wide:grid-cols-2 wide:gap-16">
        <div className="grid gap-5">
          {PAYABLE.map(({ id, max }) => (
            <Slider
              key={id}
              label={t(trajectoryAccountKey(id))}
              value={monthly[id]}
              min={0}
              max={max}
              step={25}
              onChange={(value) =>
                setMonthly((now) => ({ ...now, [id]: value }))
              }
              said={t("futurePlan.whatIfPerMonth", {
                amount: euro(monthly[id]),
              })}
            />
          ))}
          <p className="min-h-7 text-lg font-semibold" aria-live="polite">
            {gain > 0
              ? t("trajectory.whatIfResult", {
                  amount: euro(gain),
                  year: String(SAMPLE_YEAR + years),
                })
              : null}
          </p>
        </div>
        <div>
          <ul>
            {result.accounts.map((account) => (
              <li
                key={account.id}
                className="flex min-h-13 items-center justify-between gap-4 text-lg font-medium wide:text-xl"
              >
                {t(trajectoryAccountKey(account.id))}
                <Figure
                  value={account.median}
                  seconds={0.7}
                  className="font-semibold"
                />
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-[34rem] text-lg leading-snug text-muted-foreground">
            {copy.note}
          </p>
        </div>
      </div>
    </div>
  );
}
