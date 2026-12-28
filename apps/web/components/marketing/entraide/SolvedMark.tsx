"use client";

import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** « Résolu », its check drawing itself as it is said. */
export function SolvedMark({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 20 20" className="size-[1.2em] shrink-0" aria-hidden>
        <m.path
          d="M3 10.6 7.8 15.4 17 5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: EASE, delay: 0.15 }}
        />
      </svg>
      {children}
    </span>
  );
}
