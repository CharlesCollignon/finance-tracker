"use client";

import { useState } from "react";
import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { PILL, PILL_ON } from "@/components/marketing/cta-classes";
import type { AheadHorizon } from "@/components/marketing/home/ahead-sample";
import { Band } from "@/components/marketing/kit/Band";
import { Drawn } from "@/components/marketing/kit/Drawn";
import { Figure } from "@/components/marketing/kit/Figure";
import {
  between,
  heightOf,
  line,
  SPAN,
  type Point,
} from "@/components/marketing/kit/paths";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];
const OPENS_ON = 10;

/**
 * Demain: the Plan's figure at five distances, on the sample person's own
 * accounts. Changing the distance counts the figure on from where it stood
 * and bends the curve to the new one, so it reads as going further and not
 * as another chart.
 */
export function Ahead({ horizons }: { horizons: AheadHorizon[] }) {
  const { ahead } = landingCopyFor(useLocale());
  const euro = useWholeCurrency();
  const [years, setYears] = useState(OPENS_ON);
  const horizon = horizons.find((one) => one.years === years)!;

  const y = heightOf(0, horizon.high * 1.04);
  const track = (which: 0 | 1 | 2) =>
    horizon.way.map((values, index): Point => [
      (index / (horizon.way.length - 1)) * SPAN,
      y(values[which]),
    ]);
  const middle = track(1);

  return (
    <Band ground="ahead">
      <div className="site-in">
        {/* Over the figure, whose own box is taller than its digits. */}
        <div className="relative z-[1] flex flex-wrap items-center justify-between gap-x-8 gap-y-3.5">
          <h2 className="site-name" aria-live="polite">
            {years === 1
              ? ahead.inOneYear
              : ahead.inYears.replace("{count}", String(years))}
          </h2>
          <div className="-ml-3 flex flex-wrap gap-1 max-wide:mb-1.5">
            {horizons.map((one) => {
              const said =
                one.years === 1
                  ? ahead.oneYear
                  : ahead.years.replace("{count}", String(one.years));
              return (
                <button
                  key={one.years}
                  type="button"
                  aria-label={said}
                  aria-pressed={one.years === years}
                  onClick={() => setYears(one.years)}
                  className={cn(
                    PILL,
                    "max-wide:h-11 max-wide:min-w-11 max-wide:px-3 max-wide:text-base",
                    one.years === years ? PILL_ON : "hover:bg-secondary",
                  )}
                >
                  {/* The question over them says « ans »: on a phone the
                    figures alone, and all five on one line. */}
                  <span className="sm:hidden">{one.years}</span>
                  <span className="max-sm:hidden">{said}</span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="site-big -ml-[0.02em] text-[clamp(5.25rem,19.4vw,19.375rem)]">
          <Figure
            value={horizon.middle}
            from={horizon.way[0]![1]}
            seconds={1}
          />
        </p>
        <p className="text-[clamp(1.25rem,2.1vw,1.875rem)] font-semibold leading-snug">
          <Range
            text={ahead.between}
            low={euro(horizon.low)}
            high={euro(horizon.high)}
          />
        </p>
      </div>

      <Drawn className="mt-4 h-60 wide:h-72">
        <svg
          role="img"
          aria-label={ahead.chart}
          viewBox={`0 0 ${SPAN} ${SPAN}`}
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <m.path
            initial={false}
            animate={{ d: between(track(2), track(0)) }}
            transition={{ duration: 0.8, ease: EASE }}
            fill="var(--foreground)"
            opacity={0.14}
          />
          <m.path
            initial={false}
            animate={{ d: line(middle) }}
            transition={{ duration: 0.8, ease: EASE }}
            fill="none"
            stroke="var(--foreground)"
            strokeWidth={5}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </Drawn>

      <div className="site-in mt-9 grid gap-6 wide:grid-cols-2 wide:gap-16">
        <FadeUp>
          <p className="site-lead">{ahead.past}</p>
        </FadeUp>
        <FadeUp delay={0.1}>
          <p className="site-lead">{ahead.reading}</p>
        </FadeUp>
      </div>
    </Band>
  );
}

function Range({
  text,
  low,
  high,
}: {
  text: string;
  low: string;
  high: string;
}) {
  const [before, rest] = text.split("{low}");
  const [middle, after] = rest!.split("{high}");
  return (
    <>
      {before}
      <span className="site-amount">{low}</span>
      {middle}
      <span className="site-amount">{high}</span>
      {after}
    </>
  );
}
