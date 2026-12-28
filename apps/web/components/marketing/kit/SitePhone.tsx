"use client";

import { useRef, type ReactNode } from "react";
import {
  CalendarBlank,
  ChartBar,
  ChartPieSlice,
  MagnifyingGlass,
  Plus,
} from "@phosphor-icons/react";
import { WEALTH_PARTS, type WealthPart } from "@finance/core/wealth-history";
import { formatDayMonth } from "@finance/core/constants";
import { Orb } from "@/components/brand/Orb";
import type { AheadHorizon } from "@/components/marketing/home/ahead-sample";
import {
  between,
  heightOf,
  line,
  SPAN,
  type Point,
} from "@/components/marketing/kit/paths";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingCopyFor } from "@/components/marketing/landing-copy";
import {
  landingSampleFor,
  sampleWealth,
} from "@/components/marketing/landing-sample";
import { useLocale } from "@/lib/locale-context";
import { useFormatCurrency } from "@/lib/use-currency";
import { cn } from "@/lib/utils";

/** The app's three pages, in the order the finger turns them. */
export const PHONE_PAGES = ["month", "wealth", "ahead"] as const;
export type PhonePage = (typeof PHONE_PAGES)[number];

/** A finger's travel that turns the page. */
const TURN_PX = 36;

const CARD: Record<WealthPart, string> = {
  savings: "ground-savings",
  property: "ground-property",
  investments: "ground-investments",
};

/**
 * The app in a phone, to turn: Mois, Patrimoine and Demain side by side as
 * they are in it, moved by the names at its foot or by a finger. Drawn, not
 * photographed, on the sample month, so it speaks the reader's language and
 * says the figures the rest of the page says.
 */
export function SitePhone({
  page,
  onPage,
  plan,
  className,
}: {
  page: PhonePage;
  onPage: (page: PhonePage) => void;
  /** Ten years ahead, for Demain's figure. */
  plan: AheadHorizon;
  className?: string;
}) {
  const locale = useLocale();
  const { nav, hero } = landingCopyFor(locale);
  const index = PHONE_PAGES.indexOf(page);
  const from = useRef<number | null>(null);

  function turn(by: number) {
    const next = PHONE_PAGES[index + by];
    if (next) onPage(next);
  }

  return (
    <div
      role="group"
      aria-label={hero.phone.label}
      className={cn(
        "ground-sheet w-full max-w-94 rounded-[56px] p-2.5",
        className,
      )}
    >
      <div className="flex h-185 flex-col overflow-hidden rounded-[46px] leading-snug">
        <div
          className="min-h-0 flex-1 touch-pan-y overflow-hidden rounded-t-[46px]"
          onPointerDown={(event) => {
            from.current = event.clientX;
          }}
          onPointerUp={(event) => {
            const moved = event.clientX - (from.current ?? event.clientX);
            from.current = null;
            if (Math.abs(moved) > TURN_PX) turn(moved < 0 ? 1 : -1);
          }}
        >
          <div
            className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{ transform: `translateX(${-index * 100}%)` }}
          >
            {PHONE_PAGES.map((id) => (
              <div
                key={id}
                inert={id !== page}
                aria-hidden={id !== page}
                className={cn(
                  `ground-${id}`,
                  "flex h-full w-full shrink-0 flex-col",
                )}
              >
                {id === "month" ? (
                  <MonthScreen />
                ) : id === "wealth" ? (
                  <WealthScreen />
                ) : (
                  <AheadScreen plan={plan} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* A pixel over the sheet above, or a seam of its page shows between. */}
        <div className="relative -mt-px flex h-20.5 shrink-0 items-center justify-between bg-background pb-1.5 pl-3 pr-3.5">
          <div className="flex">
            {PHONE_PAGES.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={id === page}
                onClick={() => onPage(id)}
                className={cn(
                  "h-12 cursor-pointer rounded-full px-2 text-[1.0625rem] font-semibold transition-colors duration-hover",
                  id === page ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {nav.families[id].title}
              </button>
            ))}
          </div>
          <span
            aria-hidden
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground max-[399px]:size-12"
          >
            <Plus size={24} weight="bold" />
          </span>
        </div>
      </div>
    </div>
  );
}

function Face({
  name,
  figure,
  under,
  children,
}: {
  name: string;
  figure: string;
  under: string;
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex items-center justify-between px-5.5 pt-6">
        <p className="text-[1.0625rem] font-semibold first-letter:uppercase">
          {name}
        </p>
        <Orb size="28px" tone="mark" />
      </div>
      <p
        className={cn(
          "site-big site-amount px-5.5 pt-1 leading-none",
          // The seven figures of « 123 656 € » still fit the glass.
          figure.length > 8 ? "text-[4.75rem]" : "text-[5.25rem]",
        )}
      >
        {figure}
      </p>
      <p className="min-h-13 px-5.5 pt-1.5 text-base font-medium">{under}</p>
      <div className="relative mt-2 min-h-0 flex-1">{children}</div>
    </>
  );
}

function Curve({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${SPAN} ${SPAN}`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
    >
      {children}
    </svg>
  );
}

const STROKE = {
  fill: "none",
  stroke: "var(--foreground)",
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  vectorEffect: "non-scaling-stroke",
} as const;

function Dot({ at: [x, y] }: { at: Point }) {
  return (
    <span
      aria-hidden
      className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground"
      style={{ left: `${x / 10}%`, top: `${y / 10}%` }}
    />
  );
}

const SHEET = "ground-sheet relative shrink-0 rounded-t-[30px] px-4.5 pt-3";
const GRAB = (
  <span
    aria-hidden
    className="mx-auto mb-4 block h-1 w-10.5 rounded-full bg-[#6e625a]"
  />
);

function MonthScreen() {
  const locale = useLocale();
  const euro = useFormatCurrency();
  const { phone } = landingCopyFor(locale).hero;
  const sample = landingSampleFor(locale);
  const { curve } = sample.bearingMonth;
  const highest = Math.max(...curve.map(([, value]) => value));
  const lowest = Math.min(...curve.map(([, value]) => value));
  const y = heightOf(lowest, highest, 0.1);
  const points = curve.map(([day, value]): Point => [
    ((day - 1) / 30) * 874 + 63,
    y(value),
  ]);
  const now = curve.findIndex(([day]) => day === sample.today);
  // The two latest rows, the day they share or not said over each.
  const rows = [...sample.transactions].reverse().slice(0, 2);
  const tiles = [CalendarBlank, ChartPieSlice, ChartBar, MagnifyingGlass];

  return (
    <>
      <Face
        name={sample.monthLabel}
        figure={euro(sample.bearing.onHand)}
        under={phone.planned
          .replace("{date}", formatDayMonth("2026-03-31", locale))
          .replace("{amount}", euro(sample.bearing.free))}
      >
        <Curve>
          <path d={line(points.slice(0, now + 1))} {...STROKE} />
          <path d={line(points.slice(now))} {...STROKE} strokeDasharray="1 9" />
        </Curve>
        <Dot at={points[now]!} />
      </Face>
      <div className={cn(SHEET, "h-74 overflow-hidden")}>
        {GRAB}
        <div className="grid grid-cols-4 gap-1.75 text-center text-[0.8125rem] font-medium max-[399px]:text-[0.6875rem]">
          {tiles.map((Icon, index) => (
            <span
              key={phone.tiles[index]}
              className="flex h-17 flex-col items-center justify-center gap-1.25 rounded-[20px] bg-secondary"
            >
              <Icon size={20} aria-hidden />
              {phone.tiles[index]}
            </span>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.name} className="pt-3.5">
            <p className="text-sm text-muted-foreground">{row.dayLabel}</p>
            <div className="flex h-13.5 items-center justify-between gap-3">
              <span>
                <span className="block text-[1.0625rem] font-medium">
                  {row.name}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {row.meta}
                </span>
              </span>
              <span className="site-amount text-[1.0625rem] font-semibold">
                {euro(row.amount)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function WealthScreen() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const copy = landingCopyFor(locale);
  const past = sampleWealth();
  const sample = landingSampleFor(locale);
  const last = past.at(-1)!;
  const y = heightOf(0, 86000);
  const x = (index: number) => (index / (past.length - 1)) * 940;
  // Highest first, each laid over the one before: what shows of each is its
  // own height, and it runs on under the cards.
  const parts = [...WEALTH_PARTS];
  const edge = (from: number): Point[] => {
    const known = parts.slice(from);
    const points = past.map((point, index): Point => [
      x(index),
      y(known.reduce((sum, part) => sum + (point[part] ?? 0), 0)),
    ]);
    return [...points, [SPAN, points.at(-1)![1]]];
  };
  const foot: Point[] = [
    [0, 1700],
    [SPAN, 1700],
  ];

  return (
    <>
      <Face
        name={copy.wealth.heading}
        figure={euro(last.total + sample.bearing.onHand)}
        under={copy.hero.phone.onAccount.replace(
          "{amount}",
          euro(sample.bearing.onHand),
        )}
      >
        <Curve>
          {parts.map((part, index) => (
            <path
              key={part}
              d={between(edge(index), foot)}
              className={CARD[part]}
              style={{ fill: "var(--background)" }}
            />
          ))}
          <path d={line(edge(0).slice(0, -1))} {...STROKE} />
        </Curve>
        <Dot at={edge(0).at(-2)!} />
      </Face>
      <div className="relative shrink-0 text-[1.1875rem] font-semibold">
        {parts.map((part, index) => (
          <div
            key={part}
            className={cn(
              CARD[part],
              "flex h-27 items-center justify-between rounded-t-[30px] px-5.5 pb-8.5",
              index > 0 && "-mt-8.5",
              index === parts.length - 1 && "h-20 pb-1",
            )}
          >
            {copy.wealth.cards[part].name}
            <span className="site-big site-amount text-[2.375rem]">
              {euro(last[part] ?? 0)}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function AheadScreen({ plan }: { plan: AheadHorizon }) {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { hero, nav } = landingCopyFor(locale);
  const { phone } = hero;
  const { rollup } = landingSampleFor(locale);
  const y = heightOf(plan.way[0]![1], plan.high, 0.08);
  const track = (which: 0 | 1 | 2) =>
    plan.way.map((values, index): Point => [
      63 + (index / (plan.way.length - 1)) * 874,
      y(values[which]),
    ]);
  const flow = [
    { name: phone.spending, value: rollup.expense, ink: "bg-(--flow-expense)" },
    { name: phone.savings, value: rollup.savings, ink: "bg-(--flow-savings)" },
    {
      name: phone.investments,
      value: rollup.investment,
      ink: "bg-(--flow-investment)",
    },
    { name: phone.rest, value: rollup.left, ink: "bg-(--flow-left)" },
  ];

  return (
    <>
      <Face
        name={nav.families.ahead.title}
        figure={euro(plan.middle)}
        under={phone.between
          .replace("{low}", euro(plan.low))
          .replace("{high}", euro(plan.high))}
      >
        <Curve>
          <path
            d={between(track(2), track(0))}
            fill="var(--foreground)"
            opacity={0.16}
          />
          <path d={line(track(1))} {...STROKE} />
        </Curve>
        <Dot at={track(1).at(-1)!} />
      </Face>
      <div className={cn(SHEET, "h-68 overflow-hidden px-5")}>
        {GRAB}
        <p className="flex items-baseline justify-between text-[1.0625rem] font-semibold">
          {phone.left}
          <span className="site-big site-amount text-[2.375rem]">
            {euro(rollup.left)}
          </span>
        </p>
        <div
          aria-hidden
          className="mt-3 flex h-13 gap-0.75 overflow-hidden rounded-2xl"
        >
          {flow.map(({ name, value, ink }) => (
            <span key={name} className={ink} style={{ flex: value }} />
          ))}
        </div>
        <dl className="mt-3.5 grid grid-cols-2 gap-x-3.5 gap-y-1.5 text-[0.9375rem]">
          {flow.map(({ name, value }) => (
            <div key={name} className="flex justify-between">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="site-amount font-semibold">{euro(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3.5 grid grid-cols-2 gap-2 text-center text-base font-semibold">
          {phone.links.map((name) => (
            <span
              key={name}
              className="flex h-12 items-center justify-center rounded-[20px] bg-secondary"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
