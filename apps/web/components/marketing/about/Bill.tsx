"use client";

import { useRef } from "react";
import { m, useInView, useReducedMotion } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import type { AboutCopy } from "@/components/marketing/about-copy";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** The digits the total rolls through on its way down to nothing. */
const ROLL = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];

/** The rows print one after another, this far apart. */
const ROW_S = 0.16;

/**
 * « L'addition »: what Pluclair costs. The rows print in one after another
 * as they come into view — Pluclair itself, then the one thing paid for
 * apart, to its own service — and the total, as large as the site writes,
 * rolls down through the digits to 0.
 *
 * The price sits beside the word "free" rather than in a footnote, which is
 * what keeps that word honest (see `about-copy.ts`). Under reduced motion
 * it is all there, and the total reads 0.
 */
export function Bill({
  copy,
  euroFirst,
}: {
  copy: AboutCopy["bill"];
  /** "€0" in English, "0 €" in French. */
  euroFirst: boolean;
}) {
  return (
    <Band ground="month">
      <div className="site-in">
        <div className="grid gap-x-16 gap-y-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <RiseWords
              text={copy.heading}
              className="site-big text-site-head"
            />
            <FadeUp delay={0.1}>
              <p className="site-lead mt-6 max-w-[30rem]">{copy.intro}</p>
            </FadeUp>
          </div>
          <ul className="flex flex-col gap-1.5 wide:pt-3">
            {copy.rows.map((row, index) => (
              <li key={row.label}>
                <FadeUp
                  delay={index * ROW_S}
                  className="flex flex-col gap-x-8 gap-y-3 rounded-[26px] bg-card p-6 wide:flex-row wide:items-baseline wide:justify-between wide:px-8 wide:py-7"
                >
                  <div className="min-w-0">
                    <p className="text-xl font-semibold leading-tight wide:text-2xl wide:leading-tight">
                      {row.label}
                    </p>
                    <p className="mt-1.5 max-w-[26rem] text-lg leading-snug text-muted-foreground">
                      {row.detail}
                    </p>
                  </div>
                  <p className="shrink-0 text-xl font-semibold wide:text-right">
                    {row.amount}
                  </p>
                </FadeUp>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 wide:mt-20 wide:flex wide:items-end wide:justify-between wide:gap-16">
          <div>
            <p className="site-lead">{copy.totalLabel}</p>
            <Total euroFirst={euroFirst} />
          </div>
          <FadeUp
            delay={0.3}
            className="mt-6 wide:mt-0 wide:max-w-[24rem] wide:pb-8"
          >
            <p className="text-lg leading-normal">{copy.footnote}</p>
          </FadeUp>
        </div>
      </div>
    </Band>
  );
}

/**
 * The total: a column of digits behind a mask, rolled from 9 down to 0 the
 * first time it is seen. It fades in as the roll starts, so no digit but the
 * last is ever read standing still — the bill never says "9 €" — and it is
 * one label to a screen reader, "0 €".
 */
function Total({ euroFirst }: { euroFirst: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const still = useReducedMotion() ?? false;
  // Under reduced motion the column starts where it would end, and nothing
  // waits: the same elements either way, so hydration has nothing to
  // reconcile but the values Motion writes on mount.
  const end = `-${((ROLL.length - 1) / ROLL.length) * 100}%`;
  const now = { duration: 0 };
  const euro = (
    <span className={euroFirst ? "mr-[0.04em]" : "ml-[0.12em]"}>€</span>
  );
  return (
    <p ref={ref} className="site-big text-site-giant leading-[0.9]">
      {/* A paragraph cannot carry an aria-label, so the figure is said in
          text the eye does not see, and the roll is hidden from the ear. */}
      <span className="sr-only">{euroFirst ? "€0" : "0\u00A0€"}</span>
      <m.span
        aria-hidden
        className="flex"
        initial={{ opacity: 0 }}
        animate={seen ? { opacity: 1 } : undefined}
        transition={still ? now : { duration: 0.3, ease: EASE }}
      >
        {euroFirst ? euro : null}
        <span className="relative block h-[0.9em] overflow-hidden">
          <m.span
            className="flex flex-col"
            initial={{ y: still ? end : "0%" }}
            animate={seen ? { y: end } : undefined}
            transition={still ? now : { duration: 1.5, ease: EASE }}
          >
            {ROLL.map((digit) => (
              <span key={digit} className="block h-[0.9em] tabular-nums">
                {digit}
              </span>
            ))}
          </m.span>
        </span>
        {euroFirst ? null : euro}
      </m.span>
    </p>
  );
}
