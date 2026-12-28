"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  PILL,
  PILL_OFF,
  PILL_ON,
} from "@/components/marketing/cta-classes";
import { FEATURE_SLUGS } from "@/components/marketing/feature-slugs";
import { Band } from "@/components/marketing/kit/Band";
import {
  featureHref,
  landingCopyFor,
} from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/**
 * Everything else the app does, one at a time: a name to press, a phrase and
 * two sentences. « Masquer » does here what it does in the app: every amount
 * of the page is blurred for as long as it is chosen.
 */
export function Around() {
  const { around } = landingCopyFor(useLocale());
  const [chosen, setChosen] = useState(0);
  const item = around.items[chosen]!;
  const veiled = item.id === "privacy";

  useEffect(() => {
    if (!veiled) return;
    const page = document.querySelector("main");
    page?.setAttribute("data-veiled", "");
    return () => page?.removeAttribute("data-veiled");
  }, [veiled]);

  return (
    <Band ground="sheet">
      <div className="site-in">
        <h2 className="site-name">{around.heading}</h2>
        <div className="mt-7 grid gap-10 wide:grid-cols-2 wide:items-start wide:gap-16">
          <div className="flex flex-wrap gap-2">
            {around.items.map((one, index) => (
              <button
                key={one.id}
                type="button"
                aria-pressed={index === chosen}
                onClick={() => setChosen(index)}
                className={cn(
                  PILL,
                  "wide:h-16 wide:px-7 wide:text-[1.375rem]",
                  index === chosen ? PILL_ON : PILL_OFF,
                )}
              >
                {one.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="min-h-80 wide:min-h-84">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={item.id}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                <h3 className="site-big text-[clamp(3rem,6.4vw,6.125rem)] leading-none">
                  {item.title}
                </h3>
                <p className="site-lead mt-5 max-w-[36rem]">{item.body}</p>
                {item.link && item.id in FEATURE_SLUGS ? (
                  <Link
                    href={featureHref(item.id as keyof typeof FEATURE_SLUGS)}
                    className={cn(CTA_BASE, CTA_SIZES.md, CTA_QUIET, "mt-6")}
                  >
                    {item.link}
                  </Link>
                ) : null}
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Band>
  );
}
