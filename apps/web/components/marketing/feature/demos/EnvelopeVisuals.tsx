"use client";

import { useState } from "react";
import { m } from "motion/react";
import { CurrencyBtc } from "@phosphor-icons/react";
import { formatEuro, formatFullDate } from "@finance/core/constants";
import { EASE_STANDARD } from "@finance/core/motion";
import { FRENCH_TAX_2026 } from "@finance/core/future-plan";
import { INTL_LOCALES } from "@finance/core/i18n/locale";
import { buildPeaStatus, peaMaturityHint } from "@finance/core/pea";
import { FRENCH_SAVINGS_2026 } from "@finance/core/savings-accounts";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { landingSampleFor } from "@/components/marketing/landing-sample";
import { useLocale } from "@/lib/locale-context";
import { Figure } from "@/components/marketing/kit/Figure";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/**
 * What each envelope's card opens on: one small moving picture of the thing
 * that envelope is about — the PEA's ceiling and clock, life insurance's
 * eight years, the brokerage account's currencies, the PER's tax box,
 * bitcoin's two faces, a livret filling to its ceiling.
 *
 * The PEA is the sample person's own, so it agrees with the screen above;
 * the others are illustrations, and their figures are written here. Every
 * rule — the ceilings, the rates, the clocks — comes from `@finance/core`,
 * where the app reads them too.
 */

type Items = LocalisedLandingCopy["demos"]["wallets"]["envelopes"]["items"];

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** A figure in the middle of a card. */
const FIGURE = "site-big text-[clamp(3rem,5.4vw,5rem)] leading-none";

/** The day the sample month is seen from: the 19th of March 2026. */
const TODAY = "2026-03-19";

export function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

function usePercentOf() {
  const locale = useLocale();
  return (fraction: number) =>
    new Intl.NumberFormat(INTL_LOCALES[locale], {
      style: "percent",
      maximumFractionDigits: 1,
    }).format(fraction);
}

/* --------------------------------------------------------------------- PEA */

/** The ceiling, filling to what was paid in, and the five years going by. */
export function PeaVisual({ copy }: { copy: Items["pea"] }) {
  const locale = useLocale();
  const sample = landingSampleFor(locale);
  const euro = (value: number) => formatEuro(Math.round(value), locale);
  const paidIn = sample.wallets.find((wallet) => wallet.id === "pea")!.invested;
  const status = buildPeaStatus(paidIn, sample.pea.openedOn, TODAY);
  const elapsed =
    (Date.parse(TODAY) - Date.parse(status.openedOn!)) /
    (Date.parse(status.maturesOn!) - Date.parse(status.openedOn!));

  return (
    <div className="grid gap-7">
      <div>
        <p className="flex flex-wrap items-baseline gap-x-3 text-lg font-medium">
          {copy.paidIn}
          <Figure value={paidIn} from={0} className={FIGURE} />
          {fill(copy.of, { ceiling: euro(status.ceiling) })}
        </p>
        <Fill share={Math.max(status.ratio, 0.03)} className="mt-4" />
        <p className="mt-2.5 text-lg text-muted-foreground">
          {fill(copy.left, { amount: euro(status.headroom) })}
        </p>
      </div>
      <div>
        <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg font-semibold">
          {copy.clock}
          <span className="font-medium text-muted-foreground">
            {fill(copy.opened, {
              date: formatFullDate(status.openedOn!, locale),
            })}
          </span>
        </p>
        <div className="mt-2.5 flex gap-1.5">
          {Array.from({ length: 5 }, (_, index) => (
            <Fill
              key={index}
              share={Math.min(1, Math.max(0, elapsed * 5 - index))}
              delay={0.3 + index * 0.18}
              className="h-7 flex-1 rounded-[10px]"
            />
          ))}
        </div>
        <p className="mt-2.5 text-lg text-muted-foreground">
          {peaMaturityHint(status, locale)}
        </p>
      </div>
    </div>
  );
}

/** A slab that fills to its share as the card comes up. */
function Fill({
  share,
  delay = 0.3,
  className,
}: {
  share: number;
  delay?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "block h-14 overflow-hidden rounded-[20px] bg-secondary",
        className,
      )}
    >
      <m.span
        className="block h-full bg-primary"
        initial={{ width: "0%" }}
        animate={{ width: `${share * 100}%` }}
        transition={{ duration: 0.9, ease: EASE, delay }}
      />
    </span>
  );
}

/* ---------------------------------------------------------- life insurance */

/** A contract in its seventh year: eight years, lit one by one. */
const AV_YEAR = 7;

export function AvVisual({ copy }: { copy: Items["av"] }) {
  const locale = useLocale();
  const { single, couple } = FRENCH_TAX_2026.lifeInsuranceAllowance;
  return (
    <div className="grid gap-7">
      <div>
        <div className="flex gap-1.5">
          {Array.from({ length: 8 }, (_, index) => (
            <Fill
              key={index}
              share={index < AV_YEAR ? 1 : 0}
              delay={0.25 + index * 0.08}
              className="flex-1 rounded-2xl"
            />
          ))}
        </div>
        <p className="mt-2.5 text-lg font-semibold">
          {fill(copy.progress, { count: String(AV_YEAR) })}
        </p>
      </div>
      <div>
        <Figure value={single} from={0} className={FIGURE} />
        <p className="mt-2 text-lg font-medium leading-snug">
          {copy.allowance}
          <span className="block text-muted-foreground">
            {fill(copy.couple, { amount: formatEuro(couple, locale) })}
          </span>
        </p>
      </div>
    </div>
  );
}

/* ----------------------------------------------------- brokerage account */

/**
 * Three shares priced abroad, each arriving in euros. The rates are a day's
 * in early 2026, for the picture; the app takes them from the market.
 */
const QUOTES = [
  { currency: "USD", price: 228.4, eur: 196.9 },
  { currency: "GBP", price: 48.2, eur: 56.7 },
  { currency: "CHF", price: 96.1, eur: 102.3 },
] as const;

export function CtoVisual({ copy }: { copy: Items["cto"] }) {
  const locale = useLocale();
  const said = (value: number, currency: string) =>
    new Intl.NumberFormat(INTL_LOCALES[locale], {
      style: "currency",
      currency,
    }).format(value);
  return (
    <ul className="grid gap-2">
      {QUOTES.map((quote, index) => (
        <m.li
          key={quote.currency}
          className="flex min-h-24 items-center justify-between gap-4 rounded-[26px] bg-card px-5.5 wide:px-7"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 + index * 0.1, duration: 0.5, ease: EASE }}
        >
          <span className="text-lg font-semibold leading-snug">
            {copy.quotes[index]}
            <span className="site-amount block font-medium text-muted-foreground">
              {said(quote.price, quote.currency)}
            </span>
          </span>
          <span className="site-big site-amount text-[clamp(2rem,3.4vw,3.25rem)] leading-none">
            {said(quote.eur, "EUR")}
          </span>
        </m.li>
      ))}
    </ul>
  );
}

/* --------------------------------------------------------- retirement plan */

/** Twelve months of 200 € adding up to the year paid in. */
const PER_MONTHLY = 200;

export function PerVisual({ copy }: { copy: Items["per"] }) {
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-lg font-semibold">
          {fill(copy.paid, { year: "2025" })}
        </p>
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, index) => (
            <m.span
              key={index}
              className="flex h-13 items-center justify-center rounded-2xl bg-secondary text-base font-semibold wide:text-lg"
              initial={{ opacity: 0, y: -18, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: 0.25 + index * 0.05,
                type: "spring",
                stiffness: 380,
                damping: 24,
              }}
            >
              {PER_MONTHLY}
            </m.span>
          ))}
        </div>
      </div>
      <p className="flex flex-wrap items-baseline gap-x-3 text-lg font-medium">
        <Figure
          value={PER_MONTHLY * 12}
          from={0}
          seconds={1.1}
          className={FIGURE}
        />
        {copy.total}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ crypto */

/** The sample's bitcoin: one face in coins, the other in euros. */
export function CryptoVisual({ copy }: { copy: Items["crypto"] }) {
  const locale = useLocale();
  const sample = landingSampleFor(locale);
  const [flipped, setFlipped] = useState(false);
  const value = sample.wallets.find((wallet) => wallet.id === "crypto")!.value;
  const btc = new Intl.NumberFormat(INTL_LOCALES[locale], {
    maximumFractionDigits: 8,
  }).format(sample.btc);

  const face =
    "absolute inset-0 flex flex-col items-center justify-center gap-1.5 rounded-full [backface-visibility:hidden]";
  return (
    <div className="flex flex-wrap items-center gap-7">
      <button
        type="button"
        onClick={() => setFlipped((side) => !side)}
        aria-label={copy.flip}
        aria-pressed={flipped}
        className={cn(
          "cursor-pointer rounded-full [perspective:900px]",
          marketingFocus,
        )}
      >
        <m.span
          className="relative block size-52 [transform-style:preserve-3d] wide:size-60"
          initial={{ rotateY: -120 }}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
        >
          <span className={cn(face, "bg-primary text-primary-foreground")}>
            <CurrencyBtc size={72} weight="bold" />
            <span className="text-lg font-semibold">{btc} BTC</span>
          </span>
          <span
            className={cn(
              face,
              "bg-[#fff7f0] text-[#1c120b] [transform:rotateY(180deg)]",
            )}
          >
            <span className="site-big site-amount text-[3.5rem] leading-none">
              {formatEuro(value, locale)}
            </span>
          </span>
        </m.span>
      </button>
      <p className="text-lg font-semibold">
        {copy.flip}
        <span className="block font-medium text-muted-foreground">
          {fill(copy.price, {
            price: formatEuro(Math.round(value / sample.btc), locale),
          })}
        </span>
      </p>
    </div>
  );
}

/* ----------------------------------------------------------------- livrets */

/** A Livret A part-way to its ceiling. */
const LIVRET_BALANCE = 8400;

export function LivretVisual({ copy }: { copy: Items["livret"] }) {
  const locale = useLocale();
  const euro = (value: number) => formatEuro(Math.round(value), locale);
  const { ceiling, rate } = FRENCH_SAVINGS_2026.livret_a;
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-3 text-lg font-medium">
        {copy.balance}
        <Figure value={LIVRET_BALANCE} from={0} className={FIGURE} />
      </p>
      <Fill
        share={LIVRET_BALANCE / ceiling!}
        className="mt-4 h-20 rounded-[26px]"
      />
      <p className="mt-2.5 flex flex-wrap justify-between gap-x-4 text-lg font-medium">
        {fill(copy.interest, {
          amount: euro(Math.round(LIVRET_BALANCE * rate)),
        })}
        <span className="text-muted-foreground">{euro(ceiling!)}</span>
      </p>
    </div>
  );
}

/** The rules each card's « tax » line quotes, filled in the reader's way. */
export function useEnvelopeFacts() {
  const locale = useLocale();
  const percent = usePercentOf();
  const euro = (value: number) => formatEuro(value, locale);
  const tax = FRENCH_TAX_2026;
  return {
    pea: {
      badge: { ceiling: euro(tax.peaContributionCeiling) },
      tax: { rate: percent(tax.socialContributions) },
    },
    av: {
      badge: {},
      tax: {
        allowance: euro(tax.lifeInsuranceAllowance.single),
        couple: euro(tax.lifeInsuranceAllowance.couple),
        rate: percent(
          tax.lifeInsuranceAfterEightYears -
            tax.socialContributionsLifeInsurance,
        ),
        social: percent(tax.socialContributionsLifeInsurance),
      },
    },
    cto: { badge: {}, tax: { rate: percent(tax.flatTax) } },
    per: { badge: {}, tax: {} },
    crypto: {
      badge: {},
      tax: {
        rate: percent(tax.flatTax),
        exemption: euro(tax.cryptoYearlyExemption),
      },
    },
    livret: {
      badge: { rate: percent(FRENCH_SAVINGS_2026.livret_a.rate) },
      tax: { ceiling: euro(FRENCH_SAVINGS_2026.livret_a.ceiling!) },
    },
  } satisfies Record<
    keyof Items,
    { badge: Record<string, string>; tax: Record<string, string> }
  >;
}
