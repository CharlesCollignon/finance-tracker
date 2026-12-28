"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import type { Ground } from "@/components/marketing/kit/grounds";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";
import {
  AvVisual,
  CryptoVisual,
  CtoVisual,
  fill,
  LivretVisual,
  PeaVisual,
  PerVisual,
  useEnvelopeFacts,
} from "./demos/EnvelopeVisuals";
import { BandHead } from "./parts";

const ORDER = ["pea", "av", "cto", "per", "crypto", "livret"] as const;
type EnvelopeId = (typeof ORDER)[number];

/** Each card's own ground, no two neighbours alike. */
const GROUND: Record<EnvelopeId, Ground> = {
  pea: "investments",
  av: "ahead",
  cto: "month",
  per: "wealth",
  crypto: "property",
  livret: "savings",
};

const EASE = [...EASE_STANDARD] as [number, number, number, number];
const LIFT = { type: "spring", stiffness: 300, damping: 24 } as const;

/**
 * Placements' own extra: the envelopes a French saver keeps, as a hand of
 * cards. The hand is closed until it scrolls in, and fans open as it
 * arrives; a card lifts under the pointer and, drawn, stands up out of the
 * hand while the one beside it comes up over the last, with a small moving
 * picture of what that envelope is about, what Pluclair keeps for it, and
 * what tax takes from it in 2026. Without the room for a hand, the cards are
 * laid out flat.
 */
export function EnvelopeDeck() {
  const { demos } = landingCopyFor(useLocale());
  const copy = demos.wallets.envelopes;
  const facts = useEnvelopeFacts();
  const [chosen, setChosen] = useState<EnvelopeId>("pea");
  const still = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  // How far each card turns from the next, in degrees: as much as the
  // column has room for, so the open hand never reaches past it.
  const handRef = useRef<HTMLDivElement>(null);
  const turn = useMotionValue(8);
  useEffect(() => {
    const hand = handRef.current;
    if (!hand) return;
    const observer = new ResizeObserver(([entry]) => {
      const half = entry!.contentRect.width / 2;
      turn.set(Math.min(9, Math.max(3, (half - 90) / 24)));
    });
    observer.observe(hand);
    return () => observer.disconnect();
  }, [turn]);
  const opened = useSpring(
    useTransform(scrollYProgress, [0.15, 0.85], [0, 1]),
    { stiffness: 90, damping: 20 },
  );
  const item = copy.items[chosen];

  return (
    <>
      <div className="site-in">
        <BandHead heading={copy.heading} hint={copy.hint} />
      </div>
      <div
        ref={ref}
        className="site-in mt-12 grid items-center gap-3 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:gap-14"
      >
        <div
          role="group"
          aria-label={copy.heading}
          ref={handRef}
          className="relative hidden h-[34rem] wide:block"
        >
          {ORDER.map((id, index) => (
            <FanCard
              key={id}
              id={id}
              name={copy.items[id].name}
              full={copy.items[id].full}
              badge={fill(copy.items[id].badge, facts[id].badge)}
              badgeLabel={copy.items[id].badgeLabel}
              slot={index - (ORDER.length - 1) / 2}
              order={index}
              chosen={id === chosen}
              onChoose={() => setChosen(id)}
              opened={opened}
              turn={turn}
              still={still}
            />
          ))}
        </div>

        <div
          role="group"
          aria-label={copy.heading}
          className="grid grid-cols-3 gap-2 wide:hidden"
        >
          {ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === chosen}
              onClick={() => setChosen(id)}
              className={cn(
                `ground-${GROUND[id]} relative flex h-24 items-end rounded-[22px] p-3.5 text-left transition-transform duration-press active:scale-[0.97]`,
                marketingFocus,
              )}
            >
              <span className="site-big text-[1.625rem] leading-[0.95]">
                {copy.items[id].name}
              </span>
              {/* Which one is drawn. */}
              <span
                aria-hidden
                className={cn(
                  "absolute right-3.5 top-3.5 size-3.5 rounded-full bg-current transition-opacity duration-hover",
                  id !== chosen && "opacity-0",
                )}
              />
            </button>
          ))}
        </div>

        <div className="grid overflow-hidden rounded-[34px]">
          <AnimatePresence initial={false}>
            <m.div
              key={chosen}
              className={cn(
                `ground-${GROUND[chosen]} col-start-1 row-start-1 flex min-h-[36rem] flex-col justify-between gap-9 rounded-[34px] p-6.5 wide:min-h-[38rem] wide:p-10`,
              )}
              initial={{ y: "102%" }}
              animate={{ y: "0%", zIndex: 1 }}
              exit={{ scale: 0.96, opacity: 0.4, zIndex: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <div>
                <h3 className="site-big text-site-sub">{item.name}</h3>
                <p className="mt-1 text-lg font-medium text-muted-foreground">
                  {item.full}
                </p>
              </div>
              <Visual id={chosen} />
              <dl className="grid gap-6 wide:grid-cols-2 wide:gap-10">
                <Fact label={copy.inApp}>{item.inApp}</Fact>
                <Fact label={copy.tax}>
                  {fill(item.tax, facts[chosen].tax)}
                </Fact>
              </dl>
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

/**
 * One card of the hand. Its place in the fan (the turn about a point well
 * below it, and the step sideways) grows with `opened`, and in the hand only
 * its name shows, as a held card shows its corner. Drawn, it rises out of
 * its place upright and turns its figure up; `pick` carries it between the
 * two on a spring.
 */
function FanCard({
  id,
  name,
  full,
  badge,
  badgeLabel,
  slot,
  order,
  chosen,
  onChoose,
  opened,
  turn,
  still,
}: {
  id: EnvelopeId;
  name: string;
  full: string;
  badge: string;
  badgeLabel: string;
  slot: number;
  order: number;
  chosen: boolean;
  onChoose: () => void;
  opened: MotionValue<number>;
  turn: MotionValue<number>;
  still: boolean;
}) {
  const pick = useSpring(chosen ? 1 : 0, { stiffness: 170, damping: 22 });
  useEffect(() => {
    if (still) {
      pick.jump(chosen ? 1 : 0);
    } else {
      pick.set(chosen ? 1 : 0);
    }
  }, [pick, chosen, still]);
  // Its place in the open hand, and how far the hand is open.
  const place = () => slot * turn.get() * (still ? 1 : opened.get());
  const rotate = useTransform(() => place() * (1 - pick.get()));
  const x = useTransform(() => place() * 3.2);
  const y = useTransform(() => pick.get() * -88);
  const scale = useTransform(() => 1 + pick.get() * 0.05);
  return (
    <m.div
      className="absolute bottom-16 left-1/2 -ml-28 h-80 w-56"
      style={{
        rotate,
        x,
        y,
        scale,
        transformOrigin: "50% 150%",
        zIndex: chosen ? 20 : order,
      }}
    >
      <m.button
        type="button"
        aria-pressed={chosen}
        onClick={onChoose}
        whileHover={still || chosen ? undefined : { y: -20 }}
        whileTap={{ scale: 0.97 }}
        transition={LIFT}
        className={cn(
          `ground-${GROUND[id]} flex size-full cursor-pointer flex-col justify-between rounded-[28px] p-5 text-left`,
          marketingFocus,
        )}
      >
        <span>
          <span className="site-big block text-[2.125rem] leading-[0.95]">
            {name}
          </span>
          <span className="mt-2 block text-base leading-snug text-muted-foreground">
            {full}
          </span>
        </span>
        <m.span
          initial={false}
          animate={{ opacity: chosen ? 1 : 0, y: chosen ? 0 : 8 }}
          transition={{ duration: 0.3, delay: chosen ? 0.15 : 0 }}
        >
          <span className="site-big block text-[2.125rem] leading-none">
            {badge}
          </span>
          <span className="mt-1.5 block text-base leading-snug text-muted-foreground">
            {badgeLabel}
          </span>
        </m.span>
      </m.button>
    </m.div>
  );
}

function Visual({ id }: { id: EnvelopeId }) {
  const { demos } = landingCopyFor(useLocale());
  const items = demos.wallets.envelopes.items;
  switch (id) {
    case "pea":
      return <PeaVisual copy={items.pea} />;
    case "av":
      return <AvVisual copy={items.av} />;
    case "cto":
      return <CtoVisual copy={items.cto} />;
    case "per":
      return <PerVisual copy={items.per} />;
    case "crypto":
      return <CryptoVisual copy={items.crypto} />;
    case "livret":
      return <LivretVisual copy={items.livret} />;
  }
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-lg font-semibold">{label}</dt>
      <dd className="mt-1.5 text-lg leading-snug text-muted-foreground">
        {children}
      </dd>
    </div>
  );
}
