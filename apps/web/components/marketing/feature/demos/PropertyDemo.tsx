"use client";

import { useState } from "react";
import { m } from "motion/react";
import { Side, Slider } from "@/components/marketing/feature/parts";
import { Drawn } from "@/components/marketing/kit/Drawn";
import { Figure } from "@/components/marketing/kit/Figure";
import {
  heightOf,
  line,
  SPAN,
  type Point,
} from "@/components/marketing/kit/paths";
import { landingSample } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";

type Copy = LocalisedLandingCopy["demos"]["property"];

const { value, owed: OWED } = landingSample.property;
const FIRST = 2026;
const YEARS = 15;
const RATE = 0.035;

/** What is left on the loan after `k` of its `YEARS` yearly payments. */
function owedAfter(k: number) {
  const growth = (1 + RATE) ** YEARS;
  return OWED * ((growth - (1 + RATE) ** k) / (growth - 1));
}

const hundreds = (amount: number) => Math.round(amount / 100) * 100;
const top = heightOf(0, value);
const POINTS = Array.from({ length: YEARS + 1 }, (_, k): Point => [
  (k / YEARS) * SPAN,
  top(owedAfter(k)),
]);

/**
 * The years of the loan, under the thumb: the home as one block, what is
 * owed at its foot shrinking year after year and what is the reader's
 * filling the rest, with the year chosen marked on it.
 */
export function PropertyDemo({ copy }: { copy: Copy }) {
  const [year, setYear] = useState(FIRST);
  const at = year - FIRST;
  const owed = hundreds(owedAfter(at));

  return (
    <div className="site-in mt-12">
      <div className="flex flex-wrap items-end justify-between gap-x-14 gap-y-6">
        <div>
          <p className="site-name" aria-live="polite">
            {copy.yours},{" "}
            {copy.year.replace("{year}", String(year)).toLowerCase()}
          </p>
          <p className="site-big -ml-[0.02em] text-site-figure text-primary">
            <Figure value={value - owed} from={0} seconds={0.4} />
          </p>
        </div>
        <div className="wide:pb-4">
          <Side name={copy.owed}>
            <Figure value={owed} seconds={0.4} />
          </Side>
        </div>
      </div>

      <div className="mt-6 px-5.5">
        <div className="relative h-56 wide:h-80">
          <Drawn className="h-full overflow-hidden rounded-[34px]">
            <svg
              aria-hidden
              viewBox={`0 0 ${SPAN} ${SPAN}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
            >
              <rect width={SPAN} height={SPAN} fill="var(--primary)" />
              <path
                d={`${line(POINTS)} L${SPAN},${SPAN} L0,${SPAN} Z`}
                fill="#6d594d"
              />
            </svg>
          </Drawn>
          <m.span
            aria-hidden
            className="absolute inset-y-0 w-1.5 -translate-x-1/2 bg-foreground"
            initial={false}
            animate={{ left: `${(at / YEARS) * 100}%` }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
          />
          <m.span
            aria-hidden
            className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
            initial={false}
            animate={{
              left: `${(at / YEARS) * 100}%`,
              top: `${top(owedAfter(at)) / 10}%`,
            }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
          />
        </div>
      </div>
      <div className="mt-3">
        <Slider
          quiet
          label={copy.heading}
          value={year}
          min={FIRST}
          max={FIRST + YEARS}
          onChange={setYear}
          said={String(year)}
        />
        <p
          aria-hidden
          className="mt-1 flex justify-between px-1 text-lg font-medium text-muted-foreground"
        >
          <span>{FIRST}</span>
          <span>{FIRST + YEARS}</span>
        </p>
      </div>
    </div>
  );
}
