"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  m,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { easeOutCubic } from "@finance/core/motion";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { cn } from "@/lib/utils";

/**
 * A figure that counts: up from `from` the first time it is seen, then from
 * one value to the next as a choice changes it. It is written whole on the
 * server, so a reader without scripts, and a search engine, read the figure.
 */
export function Figure({
  value,
  from,
  seconds = 0.9,
  says,
  className,
}: {
  value: number;
  /** Where it starts the first time it is seen; left out, it stands there. */
  from?: number;
  seconds?: number;
  /** How it is written; whole euros when left out. */
  says?: (value: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReducedMotion() ?? false;
  const whole = useWholeCurrency();
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const shown = useMotionValue(value);
  const text = useTransform(shown, (now) => (says ?? whole)(now));
  const started = useRef(from === undefined);

  // Below the window at the first paint: it can wait at its start.
  useEffect(() => {
    if (!started.current && !still && from !== undefined) {
      shown.jump(from);
    }
    // Only ever once, at the mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (still) {
      shown.jump(value);
      return;
    }
    if (!seen && !started.current) {
      return;
    }
    started.current = true;
    const run = animate(shown, value, {
      duration: seconds,
      ease: easeOutCubic,
    });
    return () => run.stop();
  }, [value, seen, still, seconds, shown]);

  return (
    <m.span ref={ref} className={cn("site-amount", className)}>
      {text}
    </m.span>
  );
}
