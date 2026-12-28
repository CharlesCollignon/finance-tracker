"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { Choice } from "@/components/marketing/feature/parts";
import { MASK } from "@/components/marketing/kit/reveal";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { cn } from "@/lib/utils";

type Copy = LocalisedLandingCopy["demos"]["ledger"];

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/**
 * The entry sheet's one trick: a shop, and the category it went in last
 * time. The categories go past like the drums of a counter.
 */
export function ShopsDemo({ copy }: { copy: Copy }) {
  const [chosen, setChosen] = useState(0);
  const { category } = copy.shops[chosen]!;
  return (
    <div className="site-in mt-9">
      <div className="flex flex-wrap gap-2">
        {copy.shops.map((shop, index) => (
          <Choice
            key={shop.shop}
            active={index === chosen}
            onClick={() => setChosen(index)}
          >
            {shop.shop}
          </Choice>
        ))}
      </div>
      <p
        aria-live="polite"
        className={cn(
          "site-big mt-6 grid text-[clamp(4rem,17.6vw,18rem)] leading-[0.92]",
          MASK,
        )}
      >
        <AnimatePresence initial={false}>
          <m.span
            key={category}
            className="col-start-1 row-start-1"
            initial={{ y: "112%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-112%" }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            {category}
          </m.span>
        </AnimatePresence>
      </p>
    </div>
  );
}
