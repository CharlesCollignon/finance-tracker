"use client";

import type { PointerEvent } from "react";
import Image from "next/image";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import type { AboutCopy } from "@/components/marketing/about-copy";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseLines } from "@/components/marketing/kit/reveal";
import { LiveStatus } from "@/components/marketing/LiveStatus";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** How the portrait follows the pointer: quick to answer, slow to settle. */
const TILT = { stiffness: 160, damping: 18, mass: 0.6 } as const;

/**
 * The page opens on a greeting, the way a letter does: the name rising line
 * by line, and beside it the photo, coming up out of the band below. It
 * leans toward the pointer. Under reduced motion it stands still.
 *
 * The photo is in `public/` at 4:5 (1200 × 1500), its metadata stripped: the
 * repository is public.
 */
export function AboutHero({ copy }: { copy: AboutCopy["hero"] }) {
  return (
    <Band ground="month" first>
      <div className="site-in grid gap-x-16 gap-y-12 pt-8 wide:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] wide:items-end">
        <div className="min-w-0">
          <FadeUp trigger="mount" delay={0.1}>
            <LiveStatus label={copy.status} />
          </FadeUp>
          <RiseLines
            lines={copy.titleLines}
            delay={0.2}
            className="site-big -ml-[0.02em] mt-6 text-[clamp(3.75rem,17vw,8rem)] leading-[0.9] wide:whitespace-nowrap wide:text-[clamp(5rem,8.6vw,8.75rem)] wide:leading-[0.9]"
          />
          <FadeUp trigger="mount" delay={0.7}>
            <p className="site-lead mt-8 max-w-[38rem]">{copy.intro}</p>
          </FadeUp>
        </div>
        <Portrait alt={copy.portraitAlt} />
      </div>
    </Band>
  );
}

function Portrait({ alt }: { alt: string }) {
  const still = useReducedMotion() ?? false;
  // Where the pointer is over the portrait, from -0.5 to 0.5 on each axis.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), TILT);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), TILT);

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (still || event.pointerType !== "mouse") {
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - box.left) / box.width - 0.5);
    py.set((event.clientY - box.top) / box.height - 0.5);
  }

  return (
    <div className="[perspective:1200px]">
      <m.div
        className="relative aspect-[4/5] overflow-hidden rounded-[34px] bg-secondary wide:max-h-[72svh] wide:w-full"
        initial={{ y: 72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.15, delay: 0.35, ease: EASE }}
        style={{ rotateX, rotateY }}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
      >
        <Image
          src="/about/charles.jpg"
          alt={alt}
          fill
          priority
          sizes="(min-width: 900px) 42vw, 92vw"
          className="object-cover object-[50%_30%]"
        />
      </m.div>
    </div>
  );
}
