"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  m,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { easeOutCubic } from "@finance/core/motion";
import { PILL, PILL_OFF, PILL_ON } from "@/components/marketing/cta-classes";
import { Band } from "@/components/marketing/kit/Band";
import { dayInFull } from "@/components/marketing/kit/dates";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { landingSample } from "@/components/marketing/landing-sample";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const { balance, charges, marge, amount, perDay, through } =
  landingSample.leftToSpend;
const DAYS = amount / perDay;

/** What is taken off the balance, in the order it is taken. */
const CHARGED = charges;
const TAKEN = charges + marge;

/**
 * « Il vous reste », worked out in front of the reader: the band opens on
 * what the bank shows, the charges to come are taken off it, then the
 * margin, and the figure left standing is the one the app gives. After that
 * it is theirs: noting a spend takes it off as it does in the app.
 *
 * The server writes the finished figure, which is also all there is under
 * reduced motion.
 */
export function LeftToSpend() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { figure } = landingCopyFor(locale);
  const date = dayInFull(through, locale);
  const still = useReducedMotion() ?? false;

  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.45 });
  const taken = useMotionValue(TAKEN);
  const spent = useMotionValue(0);
  const [stage, setStage] = useState(2);
  const [noted, setNoted] = useState<readonly number[]>([]);
  const total = noted.reduce(
    (sum, index) => sum + figure.spends[index]!.amount,
    0,
  );

  // It waits on the bank's balance until it is seen.
  useEffect(() => {
    if (!still) taken.jump(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (still) {
      taken.jump(TAKEN);
      return;
    }
    if (!seen) return;
    const run = animate(taken, [0, 0, CHARGED, CHARGED, TAKEN], {
      duration: 3.2,
      times: [0, 0.2, 0.52, 0.68, 1],
      ease: easeOutCubic,
    });
    return () => run.stop();
  }, [seen, still, taken]);
  useMotionValueEvent(taken, "change", (now) => {
    setStage(now <= 0 ? 0 : now <= CHARGED ? 1 : 2);
  });

  useEffect(() => {
    const run = animate(spent, total, {
      duration: still ? 0 : 0.45,
      ease: easeOutCubic,
    });
    return () => run.stop();
  }, [spent, total, still]);

  const left = useTransform(() => balance - taken.get() - spent.get());
  const said = useTransform(left, (now) => euro(now));
  const each = useTransform(left, (now) => euro(now / DAYS));
  const chargesGrow = useTransform(taken, (now) => Math.min(now, CHARGED));
  const margeGrow = useTransform(taken, (now) => Math.max(0, now - CHARGED));

  const captions = [
    figure.balance,
    figure.less.replace("{date}", date),
    figure.title.replace("{date}", date),
  ];
  const legend = [
    { ink: "bg-foreground", name: figure.yours, value: null },
    {
      ink: "bg-[#b5480f]",
      name: figure.charges.replace("{date}", date),
      value: charges,
    },
    { ink: "bg-[#ffcfa6]", name: figure.marge, value: marge },
  ];

  return (
    <Band ground="month">
      <div className="site-in">
        <h2 className="site-name">{figure.heading}</h2>
        <div ref={box}>
          <p className="site-big -ml-[0.03em] text-site-giant leading-[0.88]">
            <m.span className="site-amount">{said}</m.span>
          </p>
          <div className="mt-3 flex min-h-[1.4em] flex-wrap items-baseline justify-between gap-x-10 gap-y-1 text-[clamp(1.375rem,2.6vw,2.375rem)] font-semibold tracking-[-0.01em]">
            <AnimatePresence mode="wait" initial={false}>
              <m.p
                key={stage}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                {captions[stage]}
              </m.p>
            </AnimatePresence>
            <p
              className={cn(
                "site-lead transition-opacity duration-500",
                stage < 2 && "opacity-0",
              )}
            >
              <Written text={figure.perDay} amount={each} />
            </p>
          </div>

          <div
            aria-hidden
            className="mt-6 flex h-18 overflow-hidden rounded-[22px] wide:h-22 wide:rounded-[28px]"
          >
            <m.span className="bg-foreground" style={{ flexGrow: left }} />
            <m.span
              className="border-l-4 border-background bg-[#b5480f] bg-clip-padding"
              style={{ flexGrow: chargesGrow }}
            />
            <m.span
              className="border-l-4 border-background bg-[#ffcfa6] bg-clip-padding"
              style={{ flexGrow: margeGrow }}
            />
          </div>
          <ul className="mt-4.5 flex flex-wrap gap-x-9 gap-y-1.5 text-lg font-medium">
            {legend.map(({ ink, name, value }, index) => (
              <li
                key={name}
                className={cn(
                  "inline-flex items-center gap-2.5 transition-opacity duration-500",
                  stage < index && "opacity-0",
                )}
              >
                <i aria-hidden className={cn("size-3.5 rounded-[5px]", ink)} />
                {name}
                {value ? (
                  <b className="site-amount font-semibold">{euro(value)}</b>
                ) : null}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-12 grid gap-9 wide:grid-cols-2 wide:gap-16">
          <FadeUp>
            <p className="site-lead">{figure.body}</p>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="mb-3 text-lg font-semibold">{figure.spend}</p>
            <div className="flex flex-wrap gap-2">
              {figure.spends.map((spend, index) => {
                const on = noted.includes(index);
                return (
                  <button
                    key={spend.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setNoted(
                        on
                          ? noted.filter((other) => other !== index)
                          : [...noted, index],
                      )
                    }
                    className={cn(
                      PILL,
                      "wide:h-15 wide:px-6",
                      on ? PILL_ON : PILL_OFF,
                    )}
                  >
                    {spend.name}
                    <span className="site-amount">{euro(-spend.amount)}</span>
                  </button>
                );
              })}
            </div>
          </FadeUp>
        </div>
      </div>
    </Band>
  );
}

/** « soit {amount} par jour », its amount counting with the figure. */
function Written({
  text,
  amount: written,
}: {
  text: string;
  amount: MotionValue<string>;
}) {
  const [before, after] = text.split("{amount}");
  return (
    <>
      {before}
      <m.span className="site-amount">{written}</m.span>
      {after}
    </>
  );
}
