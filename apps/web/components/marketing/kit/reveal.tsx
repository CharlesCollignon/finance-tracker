"use client";

import { useState, type ReactNode } from "react";
import {
  AnimatePresence,
  domAnimation,
  LazyMotion,
  m,
  MotionConfig,
} from "motion/react";
import { Plus } from "@phosphor-icons/react";
import { DURATION, EASE_STANDARD } from "@finance/core/motion";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/**
 * How the site's words and blocks arrive: one motif, said several ways.
 *
 * Things rise out of an edge. A title rises line by line out of a mask, a
 * heading word by word as it comes into view, a block with a short lift, and
 * the bands themselves come up over one another (`Band.tsx`). One curve
 * (`EASE_STANDARD`) for all of it, transforms and opacity only, but for the
 * questions' answers, which open to their height. The app fades and nothing
 * more (`docs/decisions/0012-arrivals-fade.md`); this is the site's alone.
 *
 * Under prefers-reduced-motion, `MotionConfig` drops every transform from
 * the triggered animations (what is left arrives as it is) and the
 * scroll-linked ones map every scroll position to where they come to rest.
 * Mapped, not removed: the server renders their first values into the
 * style, hydration does not correct a style attribute, and only Motion,
 * writing its values on mount, takes them back out.
 *
 * `LazyMotion` with `domAnimation`: animations, variants, exits and
 * gestures, without the layout engine the app's nav loads.
 */

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** How long a rise takes, a little slower than a block's enter: it travels. */
const RISE_S = 0.95;
const WORD_STEP_S = 0.045;
const LINE_STEP_S = 0.12;

export function MarketingMotion({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

type Trigger = "mount" | "view";

/** Animate on first paint, or once when half of it is in view. */
function play(trigger: Trigger) {
  return trigger === "mount"
    ? ({ initial: "hidden", animate: "shown" } as const)
    : ({
        initial: "hidden",
        whileInView: "shown",
        viewport: { once: true, amount: 0.5 },
      } as const);
}

const piece = {
  hidden: { y: "118%" },
  shown: { y: "0%", transition: { duration: RISE_S, ease: EASE } },
};

const TAGS = { h1: m.h1, h2: m.h2, h3: m.h3, p: m.p } as const;

/**
 * A mask a piece of type rises out of. The padding keeps inside it what goes
 * past a line this tight (the g of « argent », the accent of « Épargne ») and
 * the negative margins give the line its height back.
 */
export const MASK =
  "overflow-hidden py-[0.16em] -my-[0.16em] pr-[0.03em] -mr-[0.03em]";

/** Lines of a heading, each rising out of its own mask, one after another. */
export function RiseLines({
  lines,
  as = "h1",
  className,
  delay = 0,
  trigger = "mount",
}: {
  lines: string[];
  as?: keyof typeof TAGS;
  className?: string;
  delay?: number;
  trigger?: Trigger;
}) {
  const Tag = TAGS[as];
  return (
    <Tag
      // A column: two masks' negative margins would collapse into one.
      className={cn("flex flex-col", className)}
      aria-label={lines.join(" ")}
      {...play(trigger)}
      variants={{
        hidden: {},
        shown: {
          transition: { staggerChildren: LINE_STEP_S, delayChildren: delay },
        },
      }}
    >
      {lines.map((line) => (
        <span key={line} aria-hidden className={cn("block", MASK)}>
          <m.span className="block" variants={piece}>
            {line}
          </m.span>
        </span>
      ))}
    </Tag>
  );
}

/** A heading whose words rise one after another. */
export function RiseWords({
  text,
  as = "h2",
  className,
  delay = 0,
  trigger = "view",
}: {
  text: string;
  as?: keyof typeof TAGS;
  className?: string;
  delay?: number;
  trigger?: Trigger;
}) {
  const Tag = TAGS[as];
  const words = text.split(" ");
  return (
    <Tag
      className={className}
      aria-label={text}
      {...play(trigger)}
      variants={{
        hidden: {},
        shown: {
          transition: { staggerChildren: WORD_STEP_S, delayChildren: delay },
        },
      }}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden>
          <span className={cn("inline-block align-bottom", MASK)}>
            <m.span className="inline-block" variants={piece}>
              {word}
            </m.span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

/** A block arriving: a short lift and a fade, after the headings it serves. */
export function FadeUp({
  children,
  className,
  delay = 0,
  trigger = "view",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  trigger?: Trigger;
}) {
  return (
    <m.div
      className={className}
      {...play(trigger)}
      variants={{
        hidden: { opacity: 0, y: 14 },
        shown: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.8, delay, ease: EASE },
        },
      }}
    >
      {children}
    </m.div>
  );
}

/**
 * The questions, one open at a time, each answer opening and closing in
 * place rather than snapping. The first is open: it shows what a press does.
 */
export function Questions({
  items,
  opens = 0,
}: {
  items: readonly { question: string; answer: string }[];
  /** The one open at first; null for none. */
  opens?: number | null;
}) {
  const [open, setOpen] = useState<number | null>(opens);
  return (
    <div className="flex flex-col gap-1.5">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div
            key={item.question}
            className={cn(
              "rounded-[26px] transition-colors duration-hover",
              isOpen ? "bg-secondary" : "bg-card",
            )}
          >
            <h3>
              <button
                type="button"
                id={`question-${index}`}
                aria-expanded={isOpen}
                aria-controls={`answer-${index}`}
                onClick={() => setOpen(isOpen ? null : index)}
                className={cn(
                  "flex min-h-16 w-full items-center justify-between gap-5 rounded-[26px] px-5 py-3 text-left text-lg font-semibold leading-snug wide:px-7 wide:text-[1.375rem]",
                  marketingFocus,
                )}
              >
                {item.question}
                <m.span
                  aria-hidden
                  className="shrink-0"
                  initial={false}
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: DURATION.hover / 1000, ease: EASE }}
                >
                  <Plus size={22} weight="bold" />
                </m.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <m.div
                  id={`answer-${index}`}
                  role="region"
                  aria-labelledby={`question-${index}`}
                  className="overflow-hidden"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: DURATION.panel / 1000, ease: EASE }}
                >
                  <p className="max-w-[44rem] px-5 pb-6 text-lg leading-normal wide:px-7">
                    {item.answer}
                  </p>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
