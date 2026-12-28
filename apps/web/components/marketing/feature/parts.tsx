"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { PILL, PILL_OFF, PILL_ON } from "@/components/marketing/cta-classes";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** What a band says before its demo: a phrase, and what to try. */
export function BandHead({ heading, hint }: { heading: string; hint: string }) {
  return (
    <div className="grid gap-4 wide:grid-cols-2 wide:items-end wide:gap-16">
      <RiseWords text={heading} className="site-big text-site-sub" />
      <FadeUp delay={0.15}>
        <p className="site-lead max-w-[38rem] text-muted-foreground">{hint}</p>
      </FadeUp>
    </div>
  );
}

/** One of a few, the chosen one in the ground's ink. */
export function Choice({
  active,
  onClick,
  disabled,
  children,
}: {
  active: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        PILL,
        // Long ones take a second line on a phone rather than leave it.
        "max-wide:h-auto max-wide:min-h-12 max-wide:max-w-full max-wide:whitespace-normal max-wide:px-4.5 max-wide:py-2.5 max-wide:text-left max-wide:text-base max-wide:leading-tight wide:h-14 wide:px-6 wide:text-xl disabled:pointer-events-none disabled:opacity-40",
        active ? PILL_ON : PILL_OFF,
      )}
    >
      {children}
    </button>
  );
}

/**
 * A slider: the browser's own, so the keyboard, a finger and a screen
 * reader each have theirs.
 */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  said,
  quiet = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  /** The value as it reads, beside the label and to a screen reader. */
  said: string;
  /** What it says is already written large above it. */
  quiet?: boolean;
}) {
  return (
    <label className="block">
      <span
        className={cn(
          "flex items-baseline justify-between gap-4 text-lg font-medium",
          quiet && "sr-only",
        )}
      >
        {label}
        <span className="site-amount font-semibold">{said}</span>
      </span>
      <input
        type="range"
        className="site-range mt-1"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={said}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

/**
 * Parts of a whole, each a slab filled to its share of the largest, one
 * after another as they come into view and again when the choice changes.
 */
export function Slabs({
  rows,
}: {
  rows: { name: string; share: number; said: string }[];
}) {
  const largest = Math.max(...rows.map((row) => row.share));
  return (
    <m.ul
      // A new set grows from nothing rather than from the one before.
      key={rows[0]!.name + rows.length}
      className="flex flex-col gap-2"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      variants={{
        hidden: {},
        shown: { transition: { staggerChildren: 0.07 } },
      }}
    >
      {rows.map((row) => (
        <li
          key={row.name}
          className="relative flex min-h-19 items-center justify-between gap-4 overflow-hidden rounded-[26px] bg-card px-5 wide:min-h-24 wide:px-8"
        >
          <m.span
            aria-hidden
            className="absolute inset-y-0 left-0 w-full origin-left bg-[var(--slab)]"
            variants={{
              hidden: { scaleX: 0 },
              shown: {
                scaleX: row.share / largest,
                transition: { duration: 0.9, ease: EASE },
              },
            }}
          />
          <span className="relative text-lg font-semibold wide:text-[1.375rem]">
            {row.name}
          </span>
          <span className="site-big site-amount relative text-[2.5rem] leading-none wide:text-[3.5rem]">
            {row.said}
          </span>
        </li>
      ))}
    </m.ul>
  );
}

/** A figure's name and the figure, as a pair under the large one. */
export function Side({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="text-lg font-medium text-muted-foreground">{name}</p>
      <p className="site-big mt-1 text-[clamp(2.25rem,4vw,3.75rem)] leading-none">
        {children}
      </p>
    </div>
  );
}
