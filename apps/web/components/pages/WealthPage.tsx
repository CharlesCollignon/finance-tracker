"use client";

import { Suspense, use, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CaretDown } from "@phosphor-icons/react";
import { formatSigned } from "@finance/core/amount-sign";
import {
  capitalised,
  formatMonthLabel,
  formatPercentLabel,
  formatSignedPercentOf,
} from "@finance/core/constants";
import { returnShare } from "@finance/core/holdings-overview";
import {
  formatSignedPercent,
  type InstrumentPriceSeries,
} from "@finance/core/instrument-price-series";
import {
  positionReturnPct,
  recurringTemplatesForWallet,
  type InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { INVESTMENT_WALLET_IDS } from "@finance/core/investments";
import { valueSourceLine } from "@finance/core/property";
import { ownership } from "@finance/core/property-progress";
import {
  formatRate,
  FRENCH_SAVINGS_2026,
  SAVINGS_KINDS,
  yearlyInterest,
} from "@finance/core/savings-accounts";
import type { WealthPart, WealthPoint } from "@finance/core/wealth-history";
import {
  accountShortName,
  type AccountId,
} from "@/components/finance/accounts/account-format";
import { AddAccountSheet } from "@/components/finance/accounts/AddAccountSheet";
import { Sparkline } from "@/components/finance/charts";
import { InstrumentLogo } from "@/components/finance/InstrumentLogo";
import { InvestmentPositionSheet } from "@/components/finance/InvestmentPositionSheet";
import { AddPropertySheet } from "@/components/finance/property/AddPropertySheet";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import { WealthCurveBone } from "@/components/pages/PageSkeleton";
import {
  Fact,
  PAGE_CHIP,
  PageFigure,
  PageLine,
  useWhole,
} from "@/components/pages/parts";
import { PartCurve, WealthCurve } from "@/components/pages/WealthCurve";
import { ICON } from "@/lib/icon-scale";
import { useLocale, useT } from "@/lib/locale-context";
import type { PlacementsBase } from "@/lib/queries/placements";
import type { Wealth, WealthHome } from "@/lib/queries/wealth";
import { useFormatCurrency } from "@/lib/use-currency";
import { useSettled } from "@/lib/use-settled";
import { cn } from "@/lib/utils";

type Prices = Promise<Record<string, InstrumentPriceSeries>>;

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * « Patrimoine »: everything owned less what is owed, month by month as far
 * back as anything dated goes, over three cards that overlap, savings,
 * property and investments. Reading along the line puts a month in the
 * page's figure and in each card's. Side by side they each say
 * what they hold; pressing one widens it, and its holdings become a table.
 * On a phone they are the app's pile: a strip each, opening under the press.
 */
export function WealthPage({
  wealth,
  history,
  prices,
}: {
  wealth: Wealth;
  /** What it was all worth, month by month, landing after the figures. */
  history: Promise<WealthPoint[]>;
  /** A year of prices by symbol, landing after the figures. */
  prices: Prices | null;
}) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const whole = useWhole();
  const { placements, homes } = wealth;
  const [open, setOpen] = useState<WealthPart | null>(null);
  const [adding, setAdding] = useState(false);
  const [addingHome, setAddingHome] = useState(false);

  const savings = placements?.savings.accounts ?? [];
  const wallets = (placements?.portfolio.columns ?? []).filter(
    (column) => column.items.length > 0,
  );
  const homesNet = (homes ?? []).reduce(
    (sum, { position }) => sum + position.netValue,
    0,
  );
  const setAside = placements
    ? placements.fundingNeeds.reduce(
        (sum, need) => sum + need.monthlyTotal,
        0,
      ) +
      Object.values(placements.savingsMonthly).reduce(
        (sum, monthly) => sum + monthly,
        0,
      )
    : 0;
  const { totalGainLoss = 0, totalInvested = 0 } = placements?.portfolio ?? {};
  const gainShare = returnShare(totalGainLoss, totalInvested);

  const missingSavings = SAVINGS_KINDS.filter(
    (kind) => !savings.some((account) => account.kind === kind),
  );
  const missingWallets = INVESTMENT_WALLET_IDS.filter(
    (wallet) => !placements?.keptWallets.includes(wallet),
  );
  const canAdd =
    placements !== null && missingSavings.length + missingWallets.length > 0;

  const toggle = (id: WealthPart) => () =>
    setOpen((current) => (current === id ? null : id));

  const { done, value } = useSettled(history);
  const past = value ?? [];
  const [read, setRead] = useState<number | null>(null);
  const then = read === null ? null : (past[read] ?? null);
  const monthOf = ({ on }: WealthPoint) =>
    formatMonthLabel(Number(on.slice(0, 4)), Number(on.slice(5, 7)), locale);
  const month = then
    ? read === past.length - 1
      ? t("mix.today")
      : capitalised(monthOf(then))
    : null;
  /** A card's figure: today's, or the one of the month being read. */
  const said = (part: WealthPart, now: number) => (then ? then[part] : now);
  const partCurve = (part: WealthPart) => {
    const first = past.find((point) => point[part] !== null);
    return first ? (
      <PartCurve
        part={part}
        past={past}
        active={read}
        onActive={setRead}
        label={t("mix.partCurve", { name: t(`mix.${part}`) })}
        reading={month ?? t("mix.since", { month: monthOf(first) })}
      />
    ) : null;
  };

  /** Placements, open on the first account of a card, in the reader's order. */
  const accountsFrom = (ofCard: (id: AccountId) => boolean) => {
    const first = placements?.accounts.find(ofCard);
    return first ? `/investments?account=${first}` : "/investments";
  };

  const cards: ReactNode[] = [];
  if (placements && savings.length > 0) {
    cards.push(
      <WealthCard
        key="savings"
        ground="ground-savings"
        name={t("mix.savings")}
        amount={said("savings", wealth.savingsTotal)}
        curve={partCurve("savings")}
        open={open === "savings"}
        narrow={open !== null && open !== "savings"}
        onToggle={toggle("savings")}
        detail={accountsFrom((id) => savings.some(({ kind }) => kind === id))}
      >
        <SavingsLines placements={placements} />
      </WealthCard>,
    );
  }
  if (homes && homes.length > 0) {
    cards.push(
      <WealthCard
        key="property"
        ground="ground-property"
        name={t("mix.property")}
        amount={said("property", homesNet)}
        curve={partCurve("property")}
        open={open === "property"}
        narrow={open !== null && open !== "property"}
        onToggle={toggle("property")}
        detail="/property"
      >
        <HomeLines homes={homes} />
      </WealthCard>,
    );
  }
  if (placements && wallets.length > 0) {
    cards.push(
      <WealthCard
        key="investments"
        ground="ground-investments"
        name={t("mix.investments")}
        amount={said("investments", placements.portfolio.totalMarketValue)}
        curve={partCurve("investments")}
        open={open === "investments"}
        narrow={open !== null && open !== "investments"}
        onToggle={toggle("investments")}
        detail={accountsFrom((id) =>
          wallets.some(({ walletId }) => walletId === id),
        )}
      >
        <InvestmentLines placements={placements} prices={prices} />
      </WealthCard>,
    );
  }

  return (
    <div className="fade-in flex min-w-0 flex-1 flex-col">
      <section className="px-4 pb-8 pt-1 md:px-6 lg:px-10 lg:pb-10">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-semibold">{t("mix.wealth")}</h1>
          <div className="flex flex-wrap gap-2">
            {homes && homes.length === 0 ? (
              <button
                type="button"
                onClick={() => setAddingHome(true)}
                className={PAGE_CHIP}
              >
                {t("property.add")}
              </button>
            ) : null}
            {canAdd ? (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className={PAGE_CHIP}
              >
                {t("mix.startWealth")}
              </button>
            ) : null}
          </div>
        </div>
        <PageFigure
          value={wealth.net}
          reading={then?.total ?? null}
          negative={(then?.total ?? wealth.net) < 0}
        />
        <div className="mt-2">
          <PageLine>
            {month ? (
              t("mix.wealthOn", { date: month })
            ) : placements === null && cards.length === 0 ? (
              t("mix.jointWealth")
            ) : wealth.account === null ? (
              t("mix.withoutAccount")
            ) : (
              <PrivateAmount>
                {t("mix.withAccount", { amount: whole(wealth.account) })}
              </PrivateAmount>
            )}
          </PageLine>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
          {placements?.portfolio.hasMarketSnapshot && totalGainLoss !== 0 ? (
            <Fact tone={totalGainLoss > 0 ? "in" : "out"}>
              {t("wallets.profitLoss")}
              <PrivateAmount>
                {formatSigned(totalGainLoss, whole)}
                {gainShare !== null
                  ? ` · ${formatSignedPercentOf(gainShare, locale)}`
                  : ""}
              </PrivateAmount>
            </Fact>
          ) : null}
          {setAside > 0 ? (
            <Fact>
              <PrivateAmount>
                {t("mix.setAside", { amount: whole(setAside) })}
              </PrivateAmount>
            </Fact>
          ) : null}
          {wealth.owed > 0 ? (
            <Fact>
              <PrivateAmount>
                {t("mix.owed", { amount: whole(wealth.owed) })}
              </PrivateAmount>
            </Fact>
          ) : null}
        </div>
      </section>

      {cards.length === 0 ? null : !done ? (
        <WealthCurveBone />
      ) : past.length > 1 ? (
        <WealthCurve
          past={past}
          active={read}
          onActive={setRead}
          label={t("mix.wealthCurve")}
          reading={month ?? t("mix.today")}
          // On under the first cards' corners, which open onto it.
          className="-mb-[var(--shell-radius)] h-54 md:h-72"
        />
      ) : null}

      {cards.length > 0 ? (
        // Each over the one before it by the radius of its corner. The row
        // ends with the page, whatever the cards hold.
        <div className="flex min-w-0 flex-1 flex-col max-lg:[&>*+*]:-mt-[2.125rem] lg:flex-row lg:[&>*+*]:-ml-[2.125rem]">
          {cards}
        </div>
      ) : null}

      {placements ? (
        <AddAccountSheet
          open={adding}
          onOpenChange={setAdding}
          savingsKinds={missingSavings}
          wallets={missingWallets}
          savingsAvailable={placements.savings.available}
          linkable={placements.savings.linkable}
          // Its own page: where a wallet just added gets its first line.
          onAdded={(id) => router.push(`/investments?account=${id}`)}
        />
      ) : null}
      {homes ? (
        <AddPropertySheet open={addingHome} onOpenChange={setAddingHome} />
      ) : null}
    </div>
  );
}

/**
 * The first card starts where the page's figure does, and each keeps clear
 * of the corner the next one lays over it.
 */
const CARD_INSET = "lg:group-first/card:pl-10 lg:group-not-last/card:pr-14";

/**
 * One of the three: its name and its figure, a press away from the room it
 * needs to say the rest. `--shell-radius` of it lies under the next card, so
 * its content keeps clear of that edge.
 */
function WealthCard({
  ground,
  name,
  amount,
  curve,
  open,
  narrow,
  onToggle,
  detail,
  children,
}: {
  ground: string;
  name: string;
  /** Null for a month before anything in it was known. */
  amount: number | null;
  /** What it has been worth, once there is the room to draw it. */
  curve: ReactNode;
  open: boolean;
  /** Another card has the room. */
  narrow: boolean;
  onToggle: () => void;
  /** The screen that says all of it, and where it is added to. */
  detail: string;
  children: ReactNode;
}) {
  const t = useT();
  const whole = useWhole();
  return (
    <section
      className={cn(
        ground,
        "group/card @container/card relative flex min-w-0 flex-col rounded-t-shell pb-8 lg:basis-0 lg:pb-10",
        "transition-[flex-grow] duration-[320ms] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        open ? "lg:grow-[2.6]" : "lg:grow",
        // On a phone the last strip runs down to the dock.
        "max-lg:last:flex-1",
      )}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-3 rounded-t-shell px-5 pb-3 pt-6 text-left md:px-7 lg:pb-4 lg:pt-7",
          CARD_INSET,
          FOCUS,
        )}
      >
        <span className="min-w-0 max-lg:flex max-lg:flex-1 max-lg:items-center max-lg:justify-between max-lg:gap-3">
          <span className="block truncate text-lg font-semibold">{name}</span>
          <PrivateAmount
            className={cn(
              "block whitespace-nowrap font-serif font-semibold leading-none tracking-[-0.02em]",
              "text-[2.125rem] lg:mt-2 lg:text-[clamp(2.25rem,13cqw,4.5rem)]",
              // After the size, which resets it: « Détail » sits close under.
              "lg:leading-none",
            )}
          >
            {amount === null ? "—" : whole(amount)}
          </PrivateAmount>
        </span>
        <CaretDown
          size={ICON.lg}
          weight="bold"
          aria-hidden
          className={cn(
            "shrink-0 transition-transform duration-hover lg:self-start lg:mt-1.5",
            open ? "rotate-180 lg:rotate-90" : "lg:-rotate-90",
          )}
        />
      </button>
      {/* Right under the figure, wherever that stands: at the left of a
          column, at the right of a strip. */}
      <div
        className={cn(
          "flex px-5 pb-5 max-lg:justify-end md:px-7",
          CARD_INSET,
          // Always there in a column, so only a strip's fades in.
          open
            ? "max-lg:animate-[fade-in_var(--transition-duration-enter)_both] motion-reduce:animate-none"
            : "max-lg:hidden",
        )}
      >
        <Link
          href={detail}
          aria-label={`${t("mix.tileDetail")}, ${name}`}
          className={PAGE_CHIP}
        >
          {t("mix.tileDetail")}
          <ArrowRight size={ICON.sm} weight="bold" aria-hidden />
        </Link>
      </div>
      <div
        className={cn(
          "min-w-0 px-5 md:px-7",
          CARD_INSET,
          open ? "fade-in max-lg:pb-6" : "max-lg:hidden",
          // Beside an open card there is room for the name, the figure and
          // the way on.
          narrow && "lg:hidden",
        )}
      >
        {open ? curve : null}
        {children}
      </div>
    </section>
  );
}

/**
 * A holding as a bar the width of its card, filled by a share: how near its
 * ceiling a savings account is, how much of a home is the reader's.
 */
function ShareBar({
  share,
  name,
  amount,
  detail,
  href,
}: {
  /** Between 0 and 1; null draws no fill. */
  share: number | null;
  name: string;
  amount: string;
  detail: ReactNode;
  /** Absent for what is opened from somewhere else. */
  href?: string;
}) {
  const body = (
    <>
      {share !== null ? (
        <span
          aria-hidden
          className="privacy-share absolute inset-y-0 left-0 bg-foreground/10"
          style={{ width: `${Math.round(share * 1000) / 10}%` }}
        />
      ) : null}
      <span className="relative flex flex-col gap-1 p-4.5">
        <span className="flex items-baseline justify-between gap-3 text-lg font-semibold">
          <span className="min-w-0 truncate">{name}</span>
          <PrivateAmount className="shrink-0">{amount}</PrivateAmount>
        </span>
        <span className="privacy-sensitive text-sm leading-snug">{detail}</span>
      </span>
    </>
  );
  const box =
    "relative block min-h-24 overflow-hidden rounded-card bg-foreground/[0.08]";
  return (
    <li>
      {href ? (
        <Link
          href={href}
          className={cn(
            box,
            "transition-opacity duration-hover hover:opacity-85",
            FOCUS,
          )}
        >
          {body}
        </Link>
      ) : (
        <div className={box}>{body}</div>
      )}
    </li>
  );
}

function SavingsLines({ placements }: { placements: PlacementsBase }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const whole = useWhole();
  return (
    <ul className="grid grid-cols-1 gap-2.5 @3xl/card:grid-cols-2">
      {placements.savings.accounts.map(
        ({ id, kind, balance, rate, annualRate }) => {
          const { ceiling } = FRENCH_SAVINGS_2026[kind];
          const monthly = placements.savingsMonthly[kind] ?? 0;
          return (
            <ShareBar
              key={id}
              href={`/investments?account=${kind}`}
              share={ceiling ? Math.min(1, balance.balance / ceiling) : null}
              name={accountShortName(kind, locale)}
              amount={format(balance.balance)}
              detail={[
                t("accounts.ratePerYear", { rate: formatRate(rate, locale) }),
                t("accounts.interestPerYear", {
                  amount: whole(
                    yearlyInterest(balance.balance, {
                      kind,
                      annual_rate: annualRate,
                    }),
                  ),
                }),
                ceiling
                  ? balance.balance >= ceiling
                    ? t("accounts.ceilingReached")
                    : t("accounts.ceilingOf", {
                        balance: whole(balance.balance),
                        ceiling: whole(ceiling),
                      })
                  : null,
                monthly > 0
                  ? t("mix.setAside", { amount: whole(monthly) })
                  : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            />
          );
        },
      )}
    </ul>
  );
}

function HomeLines({ homes }: { homes: WealthHome[] }) {
  const t = useT();
  const locale = useLocale();
  const whole = useWhole();
  return (
    <ul className="grid grid-cols-1 gap-2.5 @3xl/card:grid-cols-2">
      {homes.map(({ id, name, position, loanCount, own }) => {
        const { share } = ownership(position);
        return (
          <ShareBar
            key={id}
            // A home of the space opens from « Commun », where it is kept.
            href={own ? `/property/${id}` : undefined}
            share={share}
            name={name}
            amount={whole(position.netValue)}
            detail={[
              t("property.worthLine", {
                value: whole(position.value),
                owed: whole(position.owed),
              }),
              own
                ? t("mix.yours", {
                    share: formatPercentLabel(Math.round(share * 100), locale),
                  })
                : t("mix.yourPart"),
              loanCount > 0 ? t("property.loans", { count: loanCount }) : null,
              valueSourceLine(position.estimate.source, locale, "short"),
            ]
              .filter(Boolean)
              .join(" · ")}
          />
        );
      })}
    </ul>
  );
}

/** Name, price, gain in euros, gain in percent, value: with room for them. */
const COLUMNS =
  "@2xl/card:grid @2xl/card:grid-cols-[minmax(0,1fr)_7rem_6.5rem_5.5rem_7.5rem] @2xl/card:items-center @2xl/card:gap-4";

function InvestmentLines({
  placements,
  prices,
}: {
  placements: PlacementsBase;
  prices: Prices | null;
}) {
  const t = useT();
  const locale = useLocale();
  const whole = useWhole();
  const [editing, setEditing] = useState<InvestmentPositionItem | null>(null);
  const wallets = placements.portfolio.columns.filter(
    (column) => column.items.length > 0,
  );
  const tracked = new Set(
    wallets.flatMap((column) =>
      column.items.flatMap((item) =>
        item.recurringTemplateId ? [item.recurringTemplateId] : [],
      ),
    ),
  );

  return (
    <>
      <div
        aria-hidden
        className={cn(
          COLUMNS,
          "hidden pb-1 text-sm text-muted-foreground @2xl/card:grid",
        )}
      >
        <span>{t("mix.line")}</span>
        <span>{t("mix.priceYear")}</span>
        <span className="text-right">{t("mix.gain")}</span>
        <span />
        <span className="text-right">{t("wallets.value")}</span>
      </div>
      {wallets.map((column) => (
        <section key={column.walletId} className="pb-3">
          <h2 className="flex items-baseline justify-between gap-3 pb-1 pt-2 text-sm font-medium text-muted-foreground">
            {accountShortName(column.walletId, locale)}
            <PrivateAmount>{whole(column.totalMarketValue)}</PrivateAmount>
          </h2>
          <ul>
            {column.items.map((item) => (
              <PositionRow
                key={item.id}
                item={item}
                prices={prices}
                onOpen={() => setEditing(item)}
              />
            ))}
          </ul>
        </section>
      ))}
      <InvestmentPositionSheet
        item={editing}
        walletId={editing?.walletId ?? "pea"}
        recurringOptions={recurringTemplatesForWallet(
          editing?.walletId ?? "pea",
          placements.investmentTemplates,
          tracked,
        )}
        open={editing !== null}
        onOpenChange={(next) => {
          if (!next) {
            setEditing(null);
          }
        }}
      />
    </>
  );
}

function PositionRow({
  item,
  prices,
  onOpen,
}: {
  item: InvestmentPositionItem;
  prices: Prices | null;
  onOpen: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const whole = useWhole();
  const percent = positionReturnPct(item);
  const gain = percent === null ? null : formatSigned(item.gainLoss, whole);
  const move = percent === null ? null : formatSignedPercent(percent, locale);
  const tone =
    percent === null || percent === 0
      ? undefined
      : percent > 0
        ? "text-success"
        : "text-destructive";

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={t("wallets.editPosition", { name: item.name })}
        className={cn(
          "-mx-2.5 flex min-h-16 w-[calc(100%+1.25rem)] cursor-pointer items-center justify-between gap-3 rounded-control px-2.5 py-2 text-left",
          "transition-colors duration-hover hover:bg-secondary/70",
          COLUMNS,
          FOCUS,
        )}
      >
        <span className="flex min-w-0 items-center gap-3">
          <InstrumentLogo
            symbol={item.instrumentSymbol}
            isin={item.isin}
            name={item.name}
            fallbackIcon={item.icon}
            className="size-10 shrink-0"
          />
          <span className="min-w-0">
            <span className="line-clamp-2 font-semibold">{item.name}</span>
            <span className="block truncate text-sm text-muted-foreground">
              {t("wallets.invested")}{" "}
              <PrivateAmount>{whole(item.totalInvested)}</PrivateAmount>
            </span>
          </span>
        </span>
        <span className="hidden @2xl/card:block">
          {prices && item.instrumentSymbol ? (
            // The line is late, not the row: nothing stands in for it.
            <Suspense fallback={null}>
              <YearLine prices={prices} symbol={item.instrumentSymbol} />
            </Suspense>
          ) : null}
        </span>
        <PrivateAmount
          className={cn("hidden text-right font-medium @2xl/card:block", tone)}
        >
          {gain ?? "–"}
        </PrivateAmount>
        <PrivateAmount
          className={cn("hidden text-right font-medium @2xl/card:block", tone)}
        >
          {move ?? "–"}
        </PrivateAmount>
        <span className="shrink-0 text-right">
          <PrivateAmount className="block font-semibold">
            {format(item.marketValue)}
          </PrivateAmount>
          {gain ? (
            <PrivateAmount
              className={cn("block text-sm @2xl/card:hidden", tone)}
            >
              {`${gain} · ${move}`}
            </PrivateAmount>
          ) : null}
        </span>
      </button>
    </li>
  );
}

function YearLine({ prices, symbol }: { prices: Prices; symbol: string }) {
  const series = use(prices)[symbol]?.["1Y"];
  return series ? (
    <Sparkline
      values={series.values}
      width={112}
      height={30}
      colorVar="--foreground"
      className="fade-in opacity-80"
    />
  ) : null;
}
