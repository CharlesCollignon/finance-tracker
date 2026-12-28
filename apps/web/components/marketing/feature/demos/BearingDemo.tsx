"use client";

import { useState } from "react";
import { m } from "motion/react";
import { Side, Slider } from "@/components/marketing/feature/parts";
import { dayInFull } from "@/components/marketing/kit/dates";
import { Drawn } from "@/components/marketing/kit/Drawn";
import { Figure } from "@/components/marketing/kit/Figure";
import {
  heightOf,
  line,
  SPAN,
  type Point,
} from "@/components/marketing/kit/paths";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSample } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";

type Copy = LocalisedLandingCopy["demos"]["bearing"];

const { year, month, today, bearingMonth } = landingSample;
const { curve } = bearingMonth;
const LAST = curve[curve.length - 1]![0];

/** The balance on `day`: the curve's last point on or before it. */
function balanceOn(day: number): number {
  return curve.filter(([at]) => at <= day).at(-1)![1];
}

/** What the curve still takes out after `day`: each step down, summed. */
function leavingAfter(day: number): number {
  return curve.reduce((sum, [at, balance], index) => {
    const step = index === 0 ? 0 : balance - curve[index - 1]![1];
    return at > day && step < 0 ? sum - step : sum;
  }, 0);
}

const top = heightOf(0, 4400);
const place = (day: number) => ((day - 1) / (LAST - 1)) * SPAN;
const point = (day: number): Point => [place(day), top(balanceOn(day))];
const days = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => point(from + index));

/**
 * « Le point », played: the sample month under the thumb. The balance on the
 * day it is on, what is still to go out after it, and a dot that rides the
 * curve right above the thumb, down to what the month ends on.
 */
export function BearingDemo({ copy }: { copy: Copy }) {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const [day, setDay] = useState(today);
  const date = dayInFull(
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    locale,
  );
  const balance = balanceOn(day);

  return (
    <div className="site-in mt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-6">
        <div>
          <p className="site-name">{copy.day.replace("{date}", date)}</p>
          <p
            className="site-big -ml-[0.02em] text-site-figure"
            aria-live="polite"
          >
            <Figure value={balance} seconds={0.35} />
          </p>
        </div>
        <div className="flex flex-wrap gap-x-14 gap-y-5 wide:pb-4">
          <Side name={copy.leaving}>
            <Figure value={leavingAfter(day)} seconds={0.35} />
          </Side>
          <Side name={copy.end}>
            <span className="site-amount">{euro(balanceOn(LAST))}</span>
          </Side>
        </div>
      </div>

      {/* Inset by half a thumb, so the dot is over it on every day. */}
      <div className="relative mt-6 h-48 px-5.5 wide:h-64">
        <div className="relative h-full">
          <Drawn className="h-full">
            <svg
              aria-hidden
              viewBox={`0 0 ${SPAN} ${SPAN}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              fill="none"
              strokeWidth={5}
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path
                d={`${line(days(1, LAST))} L${SPAN},${SPAN} L0,${SPAN} Z`}
                fill="var(--primary)"
                opacity={0.12}
              />
              <path
                d={line(days(1, today))}
                stroke="var(--primary)"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={line(days(today, LAST))}
                stroke="var(--primary)"
                strokeDasharray="1 11"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </Drawn>
          <m.span
            aria-hidden
            className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
            initial={false}
            animate={{
              left: `${place(day) / 10}%`,
              top: `${top(balance) / 10}%`,
            }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
          />
        </div>
      </div>
      <Slider
        quiet
        label={copy.dayLabel}
        value={day}
        min={1}
        max={LAST}
        onChange={setDay}
        said={date}
      />
    </div>
  );
}
