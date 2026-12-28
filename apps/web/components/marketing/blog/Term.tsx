"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { DURATION, EASE_STANDARD } from "@finance/core/motion";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** Half the card's width, and how near the window's edge it may come. */
const HALF = 128;
const EDGE = 16;

/**
 * A word a reader may not know — « débit différé », « unités de compte » —
 * underlined with dots, explained in a small dark card above it on a press,
 * a hover or a focus. Escape, a press elsewhere or leaving it puts the card
 * away. The explanation is in the page for a screen reader all along; under
 * reduced motion the card is simply there.
 */
export function Term({ def, children }: { def: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [nudge, setNudge] = useState(0);
  const word = useRef<HTMLSpanElement>(null);
  const id = useId();
  const still = useReducedMotion() ?? false;

  /** Over the word, moved in where that would take it past the window. */
  function show() {
    const box = word.current?.getBoundingClientRect();
    if (box) {
      const middle = box.left + box.width / 2;
      const kept = Math.min(
        document.documentElement.clientWidth - HALF - EDGE,
        Math.max(HALF + EDGE, middle),
      );
      setNudge(kept - middle);
    }
    setOpen(true);
  }

  return (
    <span
      ref={word}
      className="relative inline-block"
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-describedby={id}
        aria-expanded={open}
        onClick={show}
        onFocus={show}
        onBlur={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
          }
        }}
        className={cn(
          "cursor-help rounded-sm font-medium underline decoration-dotted decoration-2 underline-offset-4",
          marketingFocus,
        )}
      >
        {children}
      </button>
      <span id={id} className="sr-only">
        {def}
      </span>
      <AnimatePresence>
        {open ? (
          <m.span
            aria-hidden
            role="tooltip"
            initial={still ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={still ? undefined : { opacity: 0, y: 4 }}
            transition={{ duration: DURATION.hover / 1000, ease: EASE }}
            style={{ marginLeft: nudge - HALF }}
            className="ground-sheet absolute bottom-full left-1/2 z-20 mb-2 block w-64 rounded-[20px] p-4 text-left text-base font-medium leading-snug"
          >
            {def}
          </m.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
