"use client";

import { useRef, useState } from "react";
import {
  m,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import {
  monthGrid,
  weekdaysFromMonday,
} from "@/components/marketing/kit/dates";
import { Figure } from "@/components/marketing/kit/Figure";
import { landingSampleFor } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

type Copy = LocalisedLandingCopy["demos"]["charges"];

/**
 * The month's recurring entries, from the sample's templates (`name` is the
 * template's index): the salary on the 3rd, the rent on the 5th, the
 * internet on the 10th, the savings on the 12th, Netflix on the 15th, the
 * health insurance on the 25th and the PEA DCA every Friday. What they leave
 * is the sample's `rollup.left`, the figure Récurrents leads with.
 */
const ENTRIES = [
  { day: 3, amount: 3200, name: 0 },
  { day: 5, amount: -850, name: 1 },
  { day: 6, amount: -50, name: 2 },
  { day: 10, amount: -30, name: 5 },
  { day: 12, amount: -150, name: 4 },
  { day: 13, amount: -50, name: 2 },
  { day: 15, amount: -15, name: 3 },
  { day: 20, amount: -50, name: 2 },
  { day: 25, amount: -64, name: 6 },
  { day: 27, amount: -50, name: 2 },
];

/** The colours the app gives where a month's income goes. */
const FILL = {
  income: "bg-primary text-primary-foreground",
  expense: "bg-secondary",
  savings: "bg-[#ffcfa6] text-[#1c120b]",
  investment: "bg-[#b5480f] text-[#fff7f0]",
} as const;

/**
 * The month on a calendar, filling as the page scrolls past it: each
 * recurring entry drops onto its day, the salary first, and what the month
 * leaves counts down as they land.
 */
export function ChargesDemo({ copy }: { copy: Copy }) {
  const ref = useRef<HTMLDivElement>(null);
  const locale = useLocale();
  const still = useReducedMotion() ?? false;
  const sample = landingSampleFor(locale);
  const [reached, setReached] = useState(0);
  const landed = still ? ENTRIES.length : reached;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.75", "end 0.8"],
  });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.round(value * ENTRIES.length);
    setReached((now) => (now === next ? now : next));
  });

  const { column, days } = monthGrid(sample.year, sample.month);
  const left = ENTRIES.slice(0, landed).reduce(
    (sum, entry) => sum + entry.amount,
    0,
  );

  return (
    <div className="site-in mt-12 grid gap-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-end wide:gap-16">
      <div>
        <p className="site-big -ml-[0.02em] text-[clamp(4.75rem,11.6vw,11rem)]">
          <Figure value={left} seconds={0.4} />
        </p>
        <p className="site-name mt-2">{copy.left}</p>
      </div>
      <div ref={ref} className="grid grid-cols-7 gap-1 wide:gap-2">
        {weekdaysFromMonday(locale).map((name) => (
          <span
            key={name}
            aria-hidden
            className="pb-1 text-sm text-muted-foreground wide:text-base"
          >
            {name}
          </span>
        ))}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1;
          const at = ENTRIES.findIndex((entry) => entry.day === day);
          const entry = ENTRIES[at];
          const template = entry && sample.templates[entry.name]!;
          return (
            <div
              key={day}
              style={day === 1 ? { gridColumnStart: column } : undefined}
              className="relative h-15 rounded-[14px] bg-card p-1.5 text-sm wide:h-21 wide:rounded-[22px] wide:p-3 wide:text-base"
            >
              <span className="text-muted-foreground">{day}</span>
              {entry && template ? (
                <m.div
                  className={cn(
                    "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[inherit] p-1.5 wide:p-3",
                    FILL[template.type as keyof typeof FILL],
                  )}
                  initial={false}
                  animate={
                    at < landed
                      ? { opacity: 1, y: 0, scale: 1 }
                      : { opacity: 0, y: -26, scale: 0.86 }
                  }
                  transition={{ type: "spring", stiffness: 340, damping: 24 }}
                >
                  <span className="truncate">
                    {day}
                    <span className="hidden bar:inline"> {template.name}</span>
                  </span>
                  <span className="site-amount text-[0.8125rem] font-semibold wide:text-xl">
                    {entry.amount > 0 ? "+" : "−"}
                    {Math.abs(entry.amount)}
                  </span>
                </m.div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
