"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, m, useInView, useReducedMotion } from "motion/react";
import { ArrowCounterClockwise, PlusSquare } from "@phosphor-icons/react";
import { EASE_STANDARD } from "@finance/core/motion";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
} from "@/components/marketing/cta-classes";
import type { DownloadCopy } from "@/components/marketing/download-copy";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/**
 * Where the gesture is: the home screen alone, the Share sheet up, its
 * « Sur l'écran d'accueil » pressed, then the sheet gone and the icon there.
 */
type Phase = "home" | "sheet" | "tap" | "landed";

/** When each phase starts, in milliseconds after the phone comes into view. */
const TIMELINE: [Phase, number][] = [
  ["sheet", 500],
  ["tap", 1500],
  ["landed", 2100],
];

/** Apps already on the screen, unnamed; Pluclair takes the next free place. */
const TILES = 14;

/**
 * The download page's iPhone: what adding Pluclair to the home screen looks
 * like. When it comes into view the Share sheet rises, « Sur l'écran
 * d'accueil » is pressed, the sheet goes and Pluclair's icon springs into
 * the next free place, once. « Revoir » plays it again. With reduced motion the icon is simply there.
 *
 * A drawing, not a screenshot: no maker's status bar or app names, as the
 * hero's phone has none.
 */
export function IphoneHomeScreen({
  copy,
}: {
  copy: DownloadCopy["iphone"]["screen"];
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [phase, setPhase] = useState<Phase>("home");
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (!inView || reduced) {
      return;
    }
    const timers = TIMELINE.map(([next, at]) =>
      window.setTimeout(() => setPhase(next), at),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [inView, reduced, run]);

  const shown: Phase = reduced ? "landed" : phase;
  const landed = shown === "landed";

  function replay() {
    setPhase("home");
    setRun((count) => count + 1);
  }

  return (
    <div className="ground-investments relative overflow-hidden rounded-[34px] px-6 pt-10 wide:pt-14">
      <div
        ref={ref}
        role="img"
        aria-label={copy.label}
        className="ground-sheet mx-auto -mb-10 max-w-80 rounded-[52px] p-2.5"
      >
        <div
          aria-hidden
          className="relative aspect-[9/17] overflow-hidden rounded-[42px] bg-[#ffcfa6] text-[#1c120b]"
        >
          <div className="grid grid-cols-4 gap-x-[9%] gap-y-[1.1rem] px-[8%] pt-[20%]">
            {Array.from({ length: TILES }, (_, index) => (
              <AppTile key={index} deep={index % 3 === 1} />
            ))}
            <div className="relative flex flex-col items-center gap-1.5">
              {/* A ring as it lands, once, widening as it fades. */}
              {landed && !reduced ? (
                <m.span
                  key={run}
                  className="absolute inset-x-0 top-0 aspect-square rounded-[26%] bg-[#b5480f]"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: [0, 0.6, 0], scale: [0.9, 1.4, 1.9] }}
                  transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
                />
              ) : null}
              <m.div
                className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-[26%] bg-[#171210]"
                initial={false}
                animate={
                  landed ? { scale: 1, opacity: 1 } : { scale: 0.2, opacity: 0 }
                }
                transition={
                  landed
                    ? {
                        type: "spring",
                        stiffness: 420,
                        damping: 15,
                        delay: reduced ? 0 : 0.3,
                      }
                    : { duration: 0 }
                }
              >
                <Image
                  src="/icon-192.png"
                  alt=""
                  width={192}
                  height={192}
                  className="size-[66%]"
                />
              </m.div>
              <m.span
                className="text-[0.6875rem] font-semibold leading-none"
                initial={false}
                animate={{ opacity: landed ? 1 : 0 }}
                transition={{
                  duration: landed ? 0.4 : 0,
                  delay: landed && !reduced ? 0.5 : 0,
                  ease: EASE,
                }}
              >
                {copy.appName}
              </m.span>
            </div>
          </div>

          <AnimatePresence>
            {shown === "sheet" || shown === "tap" ? (
              <m.div
                key="sheet"
                className="ground-sheet absolute inset-x-2 bottom-2 rounded-[34px] p-4"
                initial={{ y: "115%" }}
                animate={{ y: "0%" }}
                exit={{ y: "115%" }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                {/* The page being shared: its icon and two lines. */}
                <div className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-secondary">
                    <Image
                      src="/icon-192.png"
                      alt=""
                      width={192}
                      height={192}
                      className="size-8"
                    />
                  </span>
                  <span className="flex flex-1 flex-col gap-1.5">
                    <span className="h-2 w-3/5 rounded-full bg-muted-foreground" />
                    <span className="h-2 w-2/5 rounded-full bg-secondary" />
                  </span>
                </div>
                {/* Who it could go to. */}
                <div className="mt-4 flex justify-between px-1">
                  {[0, 1, 2, 3].map((index) => (
                    <span
                      key={index}
                      className="size-11 rounded-full bg-secondary"
                    />
                  ))}
                </div>
                {/* What it could do, the one pressed among them. */}
                <div className="mt-4 overflow-hidden rounded-[20px] bg-card">
                  <SheetRow />
                  <m.div
                    className="relative flex min-h-12 items-center justify-between px-4"
                    initial={false}
                    animate={{
                      backgroundColor:
                        shown === "tap" ? "#fa9f55" : "rgba(250,159,85,0)",
                      color: shown === "tap" ? "#1c120b" : "#fff7f0",
                    }}
                    transition={{ duration: 0.14 }}
                  >
                    <span className="text-sm font-semibold leading-none">
                      {copy.addToHomeScreen}
                    </span>
                    <PlusSquare size={20} weight="bold" />
                  </m.div>
                  <SheetRow />
                </div>
              </m.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
      {reduced ? null : (
        <button
          type="button"
          onClick={replay}
          disabled={!landed}
          className={cn(
            CTA_BASE,
            CTA_SIZES.md,
            CTA_QUIET,
            "absolute bottom-5 right-5 bg-background transition-opacity duration-hover disabled:opacity-0",
          )}
        >
          <ArrowCounterClockwise size={18} weight="bold" aria-hidden />
          {copy.replay}
        </button>
      )}
    </div>
  );
}

/** An app on the home screen: its icon and, under it, its name as a line. */
function AppTile({ deep }: { deep: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span
        className={cn(
          "aspect-square w-full rounded-[26%]",
          deep ? "bg-[#fa9f55]" : "bg-[#fff3e6]",
        )}
      />
      <span className="h-1.5 w-3/4 rounded-full bg-[#1c120b]/15" />
    </div>
  );
}

/** One of the sheet's other actions, unread. */
function SheetRow() {
  return (
    <div className="flex min-h-10 items-center justify-between px-4">
      <span className="h-2 w-2/5 rounded-full bg-secondary" />
      <span className="size-4 rounded-[5px] bg-secondary" />
    </div>
  );
}
