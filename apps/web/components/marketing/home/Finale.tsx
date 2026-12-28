"use client";

import { useRef, type ReactNode } from "react";
import {
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { GoldOrb } from "@/components/marketing/home/GoldOrb";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseLines } from "@/components/marketing/kit/reveal";
import { LandingCtas } from "@/components/marketing/LandingCtas";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";

/**
 * The close: the mark, lit at last, rising from behind a horizon as the page
 * reaches its end, and the invitation beside it. The one light on the site,
 * and the ground it rises over is the band's own.
 */
export function Finale({
  isLoggedIn,
  demo,
  children,
}: {
  isLoggedIn: boolean;
  demo: boolean;
  /** Where the phone's app is had, once it is. */
  children?: ReactNode;
}) {
  const { finalCta } = landingCopyFor(useLocale());
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end end"],
  });
  const rise = useSpring(
    useTransform(scrollYProgress, [0, 0.9], still ? [1, 1] : [0, 1]),
    { stiffness: 90, damping: 24, mass: 0.6 },
  );

  return (
    <Band ground="sheet" last className="py-0 wide:py-0">
      <GoldOrb rise={rise} className="absolute inset-0" />
      <div
        ref={ref}
        className="site-in relative flex min-h-svh flex-col justify-end pb-14 pt-[104vw] sm:pt-[70vw] wide:justify-center wide:pb-20 wide:pt-24"
      >
        <RiseLines
          as="h2"
          trigger="view"
          lines={[...finalCta.headingLines]}
          className="site-big text-[clamp(4rem,17.4vw,9rem)] leading-[0.9] wide:text-[clamp(5.5rem,min(12.6vw,20vh),12.5rem)] wide:leading-[0.9]"
        />
        <FadeUp delay={0.2}>
          <p className="site-lead mt-8 max-w-[33rem]">{finalCta.body}</p>
          <LandingCtas isLoggedIn={isLoggedIn} demo={demo} className="mt-8">
            {children}
          </LandingCtas>
        </FadeUp>
      </div>
    </Band>
  );
}
