"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSample } from "@/components/marketing/landing-sample";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { cn } from "@/lib/utils";

type Copy = LocalisedLandingCopy["demos"]["month-read"];

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** The sample's figures the read names. */
const FIGURES = {
  groceries: landingSample.questions.figures.spent,
  housing: landingSample.questions.figures.housing,
  marge: landingSample.close.unrecordedCap,
} as const;
type FigureId = keyof typeof FIGURES;

/**
 * A read, its words arriving as if they were being written, its amounts to
 * press: each says which of the reader's own rows it is, which is the whole
 * of the promise.
 */
export function MonthReadDemo({ copy }: { copy: Copy }) {
  const euro = useWholeCurrency();
  const [chosen, setChosen] = useState<FigureId>("groceries");
  const parts = copy.sentence.split(/\{(\w+)\}/);

  return (
    <div className="site-in mt-12">
      <m.p
        className="site-big text-[clamp(2.25rem,5.4vw,5.25rem)] leading-[1.08] [text-wrap:pretty]"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
        variants={{
          hidden: {},
          shown: { transition: { staggerChildren: 0.035 } },
        }}
      >
        {parts.map((part, index) => {
          if (index % 2 === 1) {
            const id = part as FigureId;
            return (
              <m.button
                key={part}
                type="button"
                variants={WORD}
                aria-pressed={id === chosen}
                onClick={() => setChosen(id)}
                onPointerEnter={() => setChosen(id)}
                className={cn(
                  "site-amount inline-block cursor-pointer rounded-[0.24em] px-[0.18em] leading-[1.02] transition-colors duration-hover",
                  id === chosen
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary",
                  marketingFocus,
                )}
              >
                {euro(FIGURES[id])}
              </m.button>
            );
          }
          return part.split(/(?<=\s)/).map((word, at) => (
            <m.span key={`${index}-${at}`} variants={WORD}>
              {word}
            </m.span>
          ));
        })}
      </m.p>

      <div className="mt-10 min-h-32" aria-live="polite">
        <p className="site-name text-muted-foreground">{copy.from}</p>
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={chosen}
            className="site-big mt-2 text-site-sub text-primary"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {copy.sources[chosen]}
          </m.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

const WORD = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.5 } },
};
