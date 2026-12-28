"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import type { Ground } from "@/components/marketing/kit/grounds";
import { cn } from "@/lib/utils";

/**
 * One band of the site, and how it hands over to the next.
 *
 * The app has one gesture for « there is more »: a sheet drawn up over the
 * page it belongs to. The site is that gesture repeated. Each band comes up
 * over the one before by its rounded top, and the one being covered hangs
 * back — it leaves slower than the page scrolls and darkens as the app's page
 * does under a sheet — so the two are read as lying on each other rather than
 * cut one after the other. Only the band's own layer moves: the section keeps
 * its place, so nothing measured on it (a pinned part, an anchor, the
 * header's colour) shifts.
 *
 * `first` for the band a page opens on, which passes under the header and has
 * no rounded top. `last` for the one the footer follows, which stays put.
 */
export function Band({
  ground,
  id,
  first = false,
  last = false,
  label,
  className,
  children,
}: {
  ground: Ground;
  id?: string;
  first?: boolean;
  last?: boolean;
  /** The region's name, where its heading does not give one. */
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const holds = (useReducedMotion() ?? false) || last;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [first ? "start start" : "end end", "end start"],
  });
  // The band a page opens on may be shorter than the window, and its foot in
  // sight before anything is scrolled: it holds still until it is scrolled,
  // or until its foot comes in sight, whichever is later.
  const holding = useMotionValue(0);
  useEffect(() => {
    const band = ref.current;
    if (!first || !band) return;
    const measure = () => {
      const { offsetHeight } = band;
      holding.set(
        Math.min(0.95, Math.max(0, 1 - window.innerHeight / offsetHeight)),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(band);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [first, holding]);
  const leaving = useTransform(() =>
    Math.max(0, (scrollYProgress.get() - holding.get()) / (1 - holding.get())),
  );
  const y = useTransform(
    leaving,
    [0, 1],
    holds ? ["0vh", "0vh"] : ["0vh", "34vh"],
  );
  const veil = useTransform(leaving, [0, 1], holds ? [0, 0] : [0, 0.6]);

  return (
    <section
      ref={ref}
      id={id}
      data-ground={ground}
      aria-label={label}
      // An anchor stops with a little of the band before still showing, so its
      // own top is read as a sheet and its heading is clear of the header.
      className={cn("relative", !first && "-mt-[34px] scroll-mt-12")}
    >
      <m.div
        style={{ y }}
        className={cn(
          `ground-${ground} relative overflow-clip transition-colors duration-500`,
          first
            ? "-mt-(--site-top) pt-(--site-top)"
            : "rounded-t-[34px] pt-16 wide:pt-20",
          last ? "pb-16" : "pb-[calc(4rem+34px)] wide:pb-[calc(5rem+34px)]",
          className,
        )}
      >
        {children}
        <m.div
          aria-hidden
          style={{ opacity: veil }}
          className="pointer-events-none absolute inset-0 bg-[#171210]"
        />
      </m.div>
    </section>
  );
}
