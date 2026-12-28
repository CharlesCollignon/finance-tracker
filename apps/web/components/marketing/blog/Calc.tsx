"use client";

import { useRef } from "react";
import { m, useInView, useReducedMotion } from "motion/react";
import { formatEuro } from "@finance/core/constants";
import { EASE_STANDARD } from "@finance/core/motion";
import { Figure } from "@/components/marketing/kit/Figure";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** When each line prints, and when the result comes after them. */
const LINE_S = 0.2;

/**
 * A worked sum: each line printing in turn as it comes into view, signed,
 * then its result, large, counting up to itself. An example's own figures,
 * not anyone's; under reduced motion, all of it is there at once.
 */
export function Calc({
  lines,
  result,
}: {
  lines: { label: string; amount: number }[];
  result: { label: string; amount: number; note?: string };
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const still = useReducedMotion() ?? false;
  const show = (index: number) => ({
    initial: { opacity: 0, y: 12 },
    animate: seen ? { opacity: 1, y: 0 } : undefined,
    // Still: the same final state, in no time. Not `initial: false`: the
    // server cannot know the setting, and draws the lines hidden either way.
    transition: still
      ? { duration: 0 }
      : { duration: 0.5, ease: EASE, delay: index * LINE_S },
  });
  return (
    <div
      ref={ref}
      // The first sum of a guide on one ground, what answers it on another.
      className="ground-ahead my-10 rounded-[34px] px-6 pb-6 pt-7 wide:px-9 wide:pb-8 wide:pt-9 [&~&]:bg-[#fa9f55]"
    >
      <ul className="flex flex-col gap-2.5 text-lg font-medium wide:text-xl">
        {lines.map((line, index) => (
          <m.li
            key={line.label}
            {...show(index)}
            className="flex items-baseline justify-between gap-6"
          >
            <span>{line.label}</span>
            <span className="site-amount shrink-0 font-semibold">
              {line.amount > 0 && index > 0 ? "+" : line.amount < 0 ? "−" : ""}
              {formatEuro(Math.abs(line.amount), "fr")}
            </span>
          </m.li>
        ))}
      </ul>
      <m.div {...show(lines.length)} className="mt-7">
        <p className="text-lg font-medium wide:text-xl">{result.label}</p>
        <Figure
          value={result.amount}
          from={0}
          seconds={1.2}
          className="site-big block text-[clamp(4.5rem,9vw,8rem)] leading-none"
        />
        {result.note ? (
          <p className="mt-3 text-[1.0625rem] text-muted-foreground">
            {result.note}
          </p>
        ) : null}
      </m.div>
    </div>
  );
}
