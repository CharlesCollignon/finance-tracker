"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useReducedMotion } from "motion/react";
import type { AheadHorizon } from "@/components/marketing/home/ahead-sample";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp } from "@/components/marketing/kit/reveal";
import {
  PHONE_PAGES,
  SitePhone,
  type PhonePage,
} from "@/components/marketing/kit/SitePhone";

/** Long enough to read a page's figure before the next one comes. */
const TURN_MS = 3400;

/**
 * A first band with the app beside its words, open on one of its pages. The
 * band takes that page's colour, as the app does.
 *
 * Left alone, the phone turns its three pages once and comes back to Mois,
 * which says there is something to turn; a hand on it, at any moment, and it
 * is the visitor's.
 */
export function PhoneBand({
  plan,
  children,
}: {
  plan: AheadHorizon;
  children: ReactNode;
}) {
  const [page, setPage] = useState<PhonePage>("month");
  const [theirs, setTheirs] = useState(false);
  const turned = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { amount: 0.5 });
  const still = useReducedMotion() ?? false;

  useEffect(() => {
    if (theirs || still || !seen || turned.current >= PHONE_PAGES.length) {
      return;
    }
    const timer = setTimeout(() => {
      turned.current += 1;
      setPage(PHONE_PAGES[turned.current % PHONE_PAGES.length]!);
    }, TURN_MS);
    return () => clearTimeout(timer);
  }, [page, theirs, still, seen]);

  return (
    <Band ground={page} first>
      <div className="site-in grid grid-cols-[minmax(0,1fr)] items-center gap-11 pt-6 wide:min-h-[calc(100svh-var(--site-top)-7rem)] wide:grid-cols-[minmax(0,1fr)_21.25rem] wide:gap-7 wide:pt-3 min-[70rem]:grid-cols-[minmax(0,1fr)_23.5rem] min-[70rem]:gap-12">
        <div>{children}</div>
        <FadeUp
          trigger="mount"
          delay={0.25}
          className="w-full max-w-94 justify-self-center"
        >
          <div
            ref={box}
            onPointerDown={() => setTheirs(true)}
            onPointerEnter={() => setTheirs(true)}
            onFocus={() => setTheirs(true)}
          >
            <SitePhone page={page} onPage={setPage} plan={plan} />
          </div>
        </FadeUp>
      </div>
    </Band>
  );
}
