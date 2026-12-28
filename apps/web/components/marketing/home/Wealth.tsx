"use client";

import { useMemo, useState } from "react";
import { WEALTH_PARTS, type WealthPart } from "@finance/core/wealth-history";
import { Band } from "@/components/marketing/kit/Band";
import { monthInFull } from "@/components/marketing/kit/dates";
import { Drawn } from "@/components/marketing/kit/Drawn";
import { Figure } from "@/components/marketing/kit/Figure";
import { FadeUp } from "@/components/marketing/kit/reveal";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import {
  landingSampleFor,
  SAMPLE_LIVRET,
  SAMPLE_LIVRET_ROOM,
  sampleWealth,
} from "@/components/marketing/landing-sample";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { WealthCurve } from "@/components/pages/WealthCurve";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const GROUNDS: Record<WealthPart, string> = {
  savings: "ground-savings",
  property: "ground-property",
  investments: "ground-investments",
};

/** A line of a card: what, how much, and what it has gained. */
type Row = { name: string; value: string; gain?: string };

/**
 * Patrimoine as the app draws it, with its own curve: one line since 2020,
 * read with the pointer or a finger, over the three things it is made of.
 * The figure and the cards say the month under the finger.
 */
export function Wealth() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { wealth } = landingCopyFor(locale);
  const past = useMemo(() => sampleWealth(), []);
  const [read, setRead] = useState<number | null>(null);
  const [open, setOpen] = useState<WealthPart | null>(null);
  const point = past[read ?? past.length - 1]!;
  const sample = landingSampleFor(locale);
  const month = monthInFull(point.on, locale);

  const { savings, property, investments } = wealth.cards;
  const [pea, cto, crypto] = sample.wallets;
  const held = (
    name: string,
    wallet: { value: number; invested: number } | undefined,
  ): Row => ({
    name,
    value: euro(wallet!.value),
    gain: `+${euro(wallet!.value - wallet!.invested)}`,
  });
  const rows: Record<WealthPart, Row[]> = {
    savings: [
      { name: savings.livret, value: euro(SAMPLE_LIVRET) },
      { name: savings.monthly, value: euro(sample.rollup.savings) },
      { name: savings.room, value: euro(SAMPLE_LIVRET_ROOM) },
    ],
    property: [
      { name: sample.property.name, value: euro(sample.property.value) },
      { name: property.owed, value: euro(sample.property.owed) },
      {
        name: property.sales.replace(
          "{count}",
          String(sample.property.market.sales),
        ),
        value: `±${euro(sample.property.high - sample.property.value)}`,
      },
    ],
    investments: [
      held(investments.pea, pea),
      held(investments.cto, cto),
      held(investments.crypto, crypto),
    ],
  };

  return (
    <Band ground="wealth" className="pb-[34px] wide:pb-[34px]">
      <div className="site-in grid gap-5 wide:grid-cols-2 wide:items-end wide:gap-16">
        <div>
          <h2 className="site-name">
            {read === null
              ? wealth.heading
              : wealth.at.replace("{month}", month)}
          </h2>
          <p className="site-big -ml-[0.02em] text-site-figure leading-none">
            <Figure
              value={point.total + (read === null ? sample.bearing.onHand : 0)}
              from={0}
              seconds={read === null ? 1.6 : 0.2}
            />
          </p>
        </div>
        <FadeUp>
          <p className="site-lead wide:pb-3">{wealth.body}</p>
        </FadeUp>
      </div>

      <Drawn className="mt-6 h-68 wide:h-84">
        <WealthCurve
          past={past}
          active={read}
          onActive={setRead}
          label={wealth.curve}
          reading={month}
          className="h-full"
        />
      </Drawn>

      <div className="relative -mt-(--shell-radius) flex flex-col wide:flex-row">
        {WEALTH_PARTS.map((part, index) => {
          const card = wealth.cards[part];
          const isOpen = open === part;
          return (
            <article
              key={part}
              className={cn(
                GROUNDS[part],
                "min-w-0 rounded-t-[34px] transition-[flex-grow] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] wide:flex-1 wide:basis-0",
                index > 0 && "-mt-[34px] wide:-ml-[34px] wide:mt-0",
                index < 2 && "wide:pr-[34px]",
                isOpen && "wide:flex-[1.6]",
              )}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`wealth-${part}`}
                  onClick={() => setOpen(isOpen ? null : part)}
                  className={cn(
                    "flex w-full cursor-pointer items-baseline justify-between rounded-[34px] px-5 pt-6 text-left wide:block wide:px-10 wide:pt-7",
                    isOpen ? "pb-4 wide:pb-0" : "pb-14.5 wide:pb-0",
                    marketingFocus,
                    "focus-visible:-outline-offset-8",
                  )}
                >
                  <span className="site-name block">{card.name}</span>
                  <span className="site-big site-amount block text-[clamp(3.25rem,5.2vw,5.25rem)] leading-[1.12]">
                    {euro(point[part] ?? 0)}
                  </span>
                </button>
              </h3>
              <div
                id={`wealth-${part}`}
                className={cn(
                  "px-5 pb-16 wide:block wide:min-h-72 wide:px-10 wide:pb-18 wide:pt-2",
                  !isOpen && "hidden",
                )}
              >
                <p className="text-lg leading-snug wide:min-h-13">{card.say}</p>
                <dl className="mt-2.5 font-medium">
                  {rows[part].map((row) => (
                    <div
                      key={row.name}
                      className="flex min-h-13 flex-wrap items-center justify-between gap-x-4"
                    >
                      <dt>{row.name}</dt>
                      <dd className="flex gap-3">
                        {row.gain ? (
                          <span className="site-amount font-normal">
                            {row.gain}
                          </span>
                        ) : null}
                        <span className="site-amount font-semibold">
                          {row.value}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          );
        })}
      </div>
    </Band>
  );
}
