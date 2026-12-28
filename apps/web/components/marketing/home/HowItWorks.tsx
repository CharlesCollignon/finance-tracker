"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { Band } from "@/components/marketing/kit/Band";
import type { Ground } from "@/components/marketing/kit/grounds";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { landingSampleFor } from "@/components/marketing/landing-sample";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { useLocale } from "@/lib/locale-context";
import { useFormatCurrency } from "@/lib/use-currency";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

const SCENES: { ground: Ground; Scene: () => ReactNode }[] = [
  { ground: "month", Scene: NoteScene },
  { ground: "ahead", Scene: RepeatScene },
  { ground: "wealth", Scene: CheckScene },
  { ground: "investments", Scene: AskScene },
];
const COUNT = SCENES.length;

/**
 * « Comment ça marche »: the month in four gestures, a word each.
 *
 * With the room for it, the band is held while the page scrolls through the
 * four: the word being told is lit, and its scene comes up over the one
 * before, as a sheet does in the app and as the bands do on this page. A
 * word can be pressed: the page scrolls to it, so there is one position and
 * not two. Without the room, the four follow one another.
 */
export function HowItWorks() {
  const { how } = landingCopyFor(useLocale());
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 32,
    mass: 0.4,
  });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(COUNT - 1, Math.max(0, Math.floor(value * COUNT)));
    setActive((now) => (now === next ? now : next));
  });

  function show(index: number) {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const travel = box.height - window.innerHeight;
    window.scrollTo({
      top: window.scrollY + box.top + (travel * (index + 0.5)) / COUNT,
      behavior: "smooth",
    });
  }

  return (
    <Band ground="sheet" id="how" className="pinned:pt-0 pinned:pb-[34px]">
      {/* Held, where there is room. */}
      <div ref={track} className="hidden h-[420vh] pinned:block">
        <div className="site-in sticky top-0 grid h-dvh grid-cols-2 items-center gap-16 pt-(--site-top)">
          <div>
            <h2 className="site-name">{how.heading}</h2>
            <ol className="mt-5">
              {how.steps.map((step, index) => (
                <li key={step.title}>
                  <button
                    type="button"
                    aria-current={index === active ? "step" : undefined}
                    onClick={() => show(index)}
                    className={cn(
                      "site-big cursor-pointer rounded-xl text-left text-[clamp(3.25rem,min(6.7vw,12vh),6.5rem)] leading-[1.06] transition-colors duration-500",
                      index === active
                        ? "text-foreground"
                        : "text-[#8a7c73] hover:text-muted-foreground",
                      marketingFocus,
                    )}
                  >
                    {step.title}
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-6 min-h-33 max-w-[34rem]">
              <AnimatePresence mode="wait" initial={false}>
                <m.p
                  key={active}
                  className="site-lead"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: EASE }}
                >
                  {how.steps[active]!.body}
                </m.p>
              </AnimatePresence>
            </div>
          </div>
          <div className="relative h-[min(40rem,calc(100dvh-var(--site-top)-4rem))]">
            {SCENES.map(({ ground, Scene }, index) => (
              <Layer
                key={ground}
                index={index}
                progress={progress}
                hidden={index !== active}
              >
                <Card ground={ground}>
                  <Scene />
                </Card>
              </Layer>
            ))}
          </div>
        </div>
      </div>

      {/* One after another, where there is not. */}
      <div className="site-in pinned:hidden">
        <h2 className="site-name">{how.heading}</h2>
        <ol className="mt-7 grid gap-14 wide:gap-20">
          {how.steps.map((step, index) => {
            const { ground, Scene } = SCENES[index]!;
            return (
              <li
                key={step.title}
                className="grid gap-6 wide:grid-cols-2 wide:items-center wide:gap-16"
              >
                <div>
                  <h3 className="site-big text-site-head">{step.title}</h3>
                  <p className="site-lead mt-4">{step.body}</p>
                </div>
                <FadeUp>
                  <Card ground={ground} className="min-h-130">
                    <Scene />
                  </Card>
                </FadeUp>
              </li>
            );
          })}
        </ol>
      </div>
    </Band>
  );
}

/**
 * One scene of the held version: it comes up over the one before from the
 * foot of the frame, and steps back under the one after.
 */
function Layer({
  index,
  progress,
  hidden,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  hidden: boolean;
  children: ReactNode;
}) {
  const start = index / COUNT;
  const end = (index + 1) / COUNT;
  const reach = 0.16 / COUNT;
  const y = useTransform(
    progress,
    [start - reach, start + reach],
    index === 0 ? ["0%", "0%"] : ["104%", "0%"],
  );
  const last = index === COUNT - 1;
  const scale = useTransform(
    progress,
    [end - reach, end + reach],
    last ? [1, 1] : [1, 0.94],
  );
  const veil = useTransform(
    progress,
    [end - reach, end + reach],
    last ? [0, 0] : [0, 0.6],
  );
  return (
    <div
      className="absolute inset-0 overflow-hidden rounded-[34px]"
      // What is under another cannot be reached, and is not read out.
      inert={hidden}
    >
      <m.div className="relative h-full" style={{ y, scale }}>
        {children}
        <m.div
          aria-hidden
          style={{ opacity: veil }}
          className="pointer-events-none absolute inset-0 rounded-[34px] bg-[#171210]"
        />
      </m.div>
    </div>
  );
}

function Card({
  ground,
  className,
  children,
}: {
  ground: Ground;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        `ground-${ground} flex h-full flex-col justify-between gap-6 rounded-[34px] p-6.5 text-lg wide:p-10`,
        className,
      )}
    >
      {children}
    </div>
  );
}

const FIGURE =
  "site-big site-amount text-[clamp(4.75rem,min(10.4vw,19vh),10rem)] leading-[1.05]";
const CHIP =
  "inline-flex h-11 items-center rounded-full bg-secondary px-4.5 text-base font-semibold wide:h-12 wide:text-lg";
const ROW = "flex min-h-13 items-center justify-between gap-4 font-medium";

function NoteScene() {
  const locale = useLocale();
  const euro = useFormatCurrency();
  const { note } = landingCopyFor(locale).how;
  const groceries = landingSampleFor(locale).transactions[2]!;
  return (
    <>
      <div>
        <p className="site-name">{note.name}</p>
        <p className={FIGURE}>{euro(Math.abs(groceries.amount))}</p>
      </div>
      <div>
        <p className="flex h-16 items-center gap-4 rounded-[20px] bg-secondary px-5.5">
          <span className="font-semibold">{note.where}</span>
          {note.shop}
        </p>
        <p className="mb-2.5 mt-5 text-[1.0625rem]">{note.like}</p>
        <div className="flex flex-wrap gap-2">
          {note.categories.map((name, index) => (
            <span
              key={name}
              className={cn(
                CHIP,
                index === 0 && "bg-primary text-primary-foreground",
              )}
            >
              {name}
            </span>
          ))}
        </div>
        <p className="mb-2.5 mt-5 text-[1.0625rem]">{note.statement}</p>
        <div className="flex flex-wrap gap-2">
          {["CSV", "Excel", "OFX", "PDF"].map((name) => (
            <span key={name} className={CHIP}>
              {name}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function RepeatScene() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { repeat } = landingCopyFor(locale).how;
  const { templates, rollup } = landingSampleFor(locale);
  const days: Record<string, string> = {
    salary: "3",
    rent: "5",
    "emergency-fund": "12",
    netflix: "15",
  };
  const rows = Object.keys(days).map((id) =>
    templates.find((template) => template.id === id)!,
  );
  return (
    <>
      <div>
        <p className="site-name">{repeat.name}</p>
        <p className={FIGURE}>{euro(rollup.left)}</p>
        <div
          aria-hidden
          className="mt-4 flex h-16 gap-0.75 overflow-hidden rounded-[22px] wide:h-19"
        >
          <span className="bg-foreground" style={{ flex: rollup.expense }} />
          <span className="bg-[#fff3e6]" style={{ flex: rollup.savings }} />
          <span className="bg-[#b5480f]" style={{ flex: rollup.investment }} />
          <span className="bg-[#f6994a]" style={{ flex: rollup.left }} />
        </div>
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.id} className={ROW}>
            <span className="flex-1">{row.name}</span>
            <span className="text-[1.0625rem] font-normal text-muted-foreground">
              {repeat.day.replace("{day}", days[row.id]!)}
            </span>
            <span className="site-amount min-w-24 text-right font-semibold">
              {row.amount > 0 ? "+" : ""}
              {euro(row.amount)}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function CheckScene() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const copy = landingCopyFor(locale);
  const labels = copy.demos["month-close"];
  const { close } = landingSampleFor(locale);
  const expected = close.openingBalance + close.recordedIn - close.recordedOut;
  const [bank, setBank] = useState(close.closingBalance);
  const gap = expected - bank;
  return (
    <>
      <div>
        <p className="site-name" aria-live="polite">
          {gap > 0 ? labels.gap : labels.none}
        </p>
        <p className={FIGURE}>{euro(gap)}</p>
      </div>
      <div>
        <p className={ROW}>
          {labels.expected}
          <span className="site-amount font-semibold">{euro(expected)}</span>
        </p>
        <label className="block">
          <span className={ROW}>
            {labels.bank}
            <span className="site-amount font-semibold">{euro(bank)}</span>
          </span>
          <input
            type="range"
            className="site-range mt-2"
            min={expected - 400}
            max={expected}
            step={2}
            value={bank}
            aria-valuetext={euro(bank)}
            onChange={(event) => setBank(Number(event.target.value))}
          />
        </label>
        <p className="mt-3.5 text-[1.0625rem] leading-snug text-muted-foreground">
          {copy.how.check.drag}
        </p>
      </div>
    </>
  );
}

function AskScene() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { ask } = landingCopyFor(locale).how;
  const { figures } = landingSampleFor(locale).questions;
  return (
    <>
      <p className="site-big text-[clamp(2.75rem,min(4.8vw,9vh),4.5rem)] leading-none">
        {ask.question}
      </p>
      <div className="rounded-[26px] bg-secondary px-6 py-5.5 text-lg leading-snug wide:px-7 wide:text-xl wide:leading-snug">
        <p>
          <Amounts
            text={ask.answer}
            amounts={{
              spent: euro(figures.spent),
              gap: euro(figures.gap),
              before: euro(figures.before),
            }}
          />
        </p>
        <p className="mt-3">{ask.more}</p>
        <p className="mt-4 text-base leading-snug text-muted-foreground">
          {ask.note}
        </p>
      </div>
    </>
  );
}

/** A sentence with its `{amounts}` written in, each in bold and unbroken. */
function Amounts({
  text,
  amounts,
}: {
  text: string;
  amounts: Record<string, string>;
}) {
  return text.split(/\{(\w+)\}/).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <b key={part} className="site-amount font-semibold">
        {amounts[part]}
      </b>
    ),
  );
}
