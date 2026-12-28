"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/**
 * A curve drawn from its first day to its last, the first time it is seen.
 * The box is watched and what is inside it is uncovered: a clipped box is
 * never in view, and would wait for ever.
 */
export function Drawn({
  seconds = 1.7,
  className,
  children,
}: {
  seconds?: number;
  /** The box's own size: what is drawn fills it. */
  className?: string;
  children: ReactNode;
}) {
  return (
    <m.div
      className={cn("relative", className)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
    >
      <m.div
        className="h-full"
        variants={{
          hidden: { clipPath: "inset(-20% 100% 0% 0%)" },
          shown: {
            clipPath: "inset(-20% 0% 0% 0%)",
            transition: { duration: seconds, ease: EASE },
          },
        }}
      >
        {children}
      </m.div>
    </m.div>
  );
}
