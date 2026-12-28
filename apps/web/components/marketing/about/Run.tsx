"use client";

import { useRef } from "react";
import { m, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { AboutCopy } from "@/components/marketing/about-copy";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";

type Stop = AboutCopy["run"]["items"][number];

/**
 * Where the line is drawn to, and where a stop lights: the same height on
 * the screen, so the end of the line and the day it reaches agree.
 */
const READ_AT = "60%";

/**
 * The run from the first line of code to today, as a line the scroll draws
 * down the page, its days large on one side and what happened on the other.
 * A day lights as the line reaches it. Under reduced motion the line is
 * drawn and every day is lit.
 */
export function Run({ copy }: { copy: AboutCopy["run"] }) {
  const ref = useRef<HTMLOListElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: [`start ${READ_AT}`, `end ${READ_AT}`],
  });
  const drawn = useTransform(scrollYProgress, [0, 1], still ? [1, 1] : [0, 1]);

  return (
    <Band ground="investments">
      <div className="site-in">
        <RiseWords
          text={copy.heading}
          className="site-big max-w-[70rem] text-site-head"
        />
        <FadeUp delay={0.1}>
          <p className="site-lead mt-6 max-w-[38rem]">{copy.note}</p>
        </FadeUp>

        <ol
          ref={ref}
          className="relative mt-14 flex flex-col gap-10 wide:mt-20 wide:gap-14"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 left-0 w-1.5 overflow-hidden rounded-full bg-secondary wide:left-[41.6667%]"
          >
            <m.span
              className="absolute inset-0 origin-top rounded-full bg-foreground"
              style={{ scaleY: drawn }}
            />
          </span>
          {copy.items.map((stop) => (
            <Day key={stop.date} stop={stop} still={still} />
          ))}
        </ol>
      </div>
    </Band>
  );
}

function Day({ stop, still }: { stop: Stop; still: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 72%", `start ${READ_AT}`],
  });
  const opacity = useTransform(
    scrollYProgress,
    [0, 1],
    still ? [1, 1] : [0.3, 1],
  );

  return (
    <li ref={ref} className="pl-7 wide:pl-0">
      <m.div
        style={{ opacity }}
        className="grid gap-y-2 wide:grid-cols-[41.6667%_minmax(0,1fr)]"
      >
        <p className="site-big text-[2.75rem] leading-[0.95] wide:text-site-sub wide:leading-[0.9]">
          {stop.date}
        </p>
        <div className="wide:pl-10 wide:pt-1">
          <h3 className="text-xl font-semibold leading-tight wide:text-[1.75rem] wide:leading-tight">
            {stop.title}
          </h3>
          <p className="mt-1.5 max-w-[36rem] text-lg leading-normal wide:text-xl wide:leading-normal">
            {stop.body}
          </p>
        </div>
      </m.div>
    </li>
  );
}
