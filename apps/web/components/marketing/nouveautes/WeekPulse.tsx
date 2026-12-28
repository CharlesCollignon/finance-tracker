"use client";

import { useState } from "react";
import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import type { Locale } from "@finance/core/i18n/locale";
import { Figure } from "@/components/marketing/kit/Figure";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { GOTO_WEEK_EVENT } from "@/components/marketing/nouveautes/river-events";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** How long one bar takes to grow, and how far apart they start. */
const GROW_S = 0.8;
const STEP_S = 0.025;

/** A quiet week still has its mark; the busiest reaches the top. */
const LOWEST = 14;

export interface PulseWeek {
  /** The week's Monday. */
  week: string;
  count: number;
  /** Under the count: « nouveautés, semaine du 5 octobre ». */
  said: string;
}

/**
 * The foot of the first band: how many changes there are, and the rhythm of
 * the work across the whole width, one bar a week since the first line of
 * code. The quiet summer and the busy October are both there, because that
 * is how it went.
 *
 * The bars grow up out of the next band, one after another, as the page
 * opens. Pointing at one counts to its week; pressing one takes the list to
 * it. This week's is orange while it has something in it.
 */
export function WeekPulse({
  weeks,
  total,
  since,
  intro,
  locale,
}: {
  weeks: PulseWeek[];
  total: number;
  /** Under the total: « nouveautés depuis le 15 juin 2026 ». */
  since: string;
  intro: string;
  locale: Locale;
}) {
  const [pointed, setPointed] = useState<PulseWeek | null>(null);
  const max = Math.max(1, ...weeks.map((week) => week.count));
  const current = weeks[weeks.length - 1]?.week;
  const plain = (value: number) =>
    new Intl.NumberFormat(locale).format(Math.round(value));

  return (
    <>
      <FadeUp
        trigger="mount"
        delay={0.45}
        className="site-in mt-6 grid gap-7 wide:mt-10 wide:grid-cols-2 wide:items-end wide:gap-16"
      >
        <p className="site-lead max-w-[38rem]">{intro}</p>
        <p className="wide:text-right">
          <Figure
            value={pointed ? pointed.count : total}
            from={0}
            seconds={pointed ? 0.35 : 1.1}
            says={plain}
            className="site-big block text-[4rem] leading-none wide:text-[6rem]"
          />
          <span className="mt-1 block text-lg font-medium wide:text-xl">
            {pointed ? pointed.said : since}
          </span>
        </p>
      </FadeUp>
      <div
        className="mt-7 flex h-52 items-end gap-[3px] wide:mt-9 wide:h-[max(16rem,calc(100svh-var(--site-top)-30vw-11rem))]"
        onPointerLeave={() => setPointed(null)}
      >
        {weeks.map((week, index) => {
          const bar = (
            <m.span
              aria-hidden
              className={cn(
                "absolute inset-x-0 bottom-0 origin-bottom rounded-t-[10px] transition-colors duration-hover",
                week === pointed
                  ? "bg-[#b5480f]"
                  : week.week === current && week.count > 0
                    ? "bg-[#fa9f55]"
                    : "bg-foreground",
              )}
              style={{
                height: `calc(34px + ${LOWEST}px + ${week.count / max} * (100% - 34px - ${LOWEST}px))`,
              }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                duration: GROW_S,
                ease: EASE,
                delay: 0.35 + index * STEP_S,
              }}
            />
          );
          return week.count > 0 ? (
            <button
              key={week.week}
              type="button"
              aria-label={`${week.count} ${week.said}`}
              className={cn(
                "relative h-full min-w-0 flex-1 cursor-pointer rounded-t-[10px]",
                marketingFocus,
              )}
              onPointerEnter={() => setPointed(week)}
              onFocus={() => setPointed(week)}
              onBlur={() => setPointed(null)}
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent(GOTO_WEEK_EVENT, { detail: week.week }),
                )
              }
            >
              {bar}
            </button>
          ) : (
            <span
              key={week.week}
              className="relative h-full min-w-0 flex-1"
              onPointerEnter={() => setPointed(week)}
            >
              {bar}
            </span>
          );
        })}
      </div>
    </>
  );
}
