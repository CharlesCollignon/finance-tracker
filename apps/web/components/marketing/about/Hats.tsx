"use client";

import { useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { AboutCopy } from "@/components/marketing/about-copy";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";

/**
 * The three trades, one at a time: the heading holds still on the left while
 * the trades pass on the right, each lit as it crosses the middle of the
 * screen and dimmed again once it has gone by — the same light the promise
 * on the landing is read by, word by word, given here to whole ideas.
 *
 * Under reduced motion the three are simply lit.
 */
export function Hats({ copy }: { copy: AboutCopy["hats"] }) {
  return (
    <Band ground="ahead">
      <div className="site-in grid gap-x-16 gap-y-10 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="wide:sticky wide:top-32 wide:self-start">
          <RiseWords text={copy.heading} className="site-big text-site-sub" />
          <FadeUp delay={0.1}>
            <p className="site-lead mt-6 max-w-[28rem]">{copy.intro}</p>
          </FadeUp>
        </div>
        <ul className="flex flex-col gap-14 wide:gap-0">
          {copy.items.map((item) => (
            <Hat key={item.title} item={item} />
          ))}
        </ul>
      </div>
    </Band>
  );
}

function Hat({ item }: { item: { title: string; body: string } }) {
  const ref = useRef<HTMLLIElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(
    scrollYProgress,
    [0.15, 0.42, 0.62, 0.9],
    still ? [1, 1, 1, 1] : [0.16, 1, 1, 0.16],
  );

  return (
    <li ref={ref} className="flex flex-col justify-center wide:min-h-[52vh]">
      <m.div style={{ opacity }}>
        <h3 className="site-big text-site-head">{item.title}</h3>
        <p className="site-lead mt-5 max-w-[38rem]">{item.body}</p>
      </m.div>
    </li>
  );
}
