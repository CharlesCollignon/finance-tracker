"use client";

import type { CSSProperties } from "react";
import { InstrumentLogo } from "@/components/finance/InstrumentLogo";
import { Sparkline } from "@/components/finance/charts";
import { formatSigned } from "@finance/core/amount-sign";
import { formatBtcAmount, isCryptoWallet } from "@finance/core/crypto-holdings";
import {
  formatSignedPercent,
  type InstrumentPriceSeries,
  type PriceRange,
} from "@finance/core/instrument-price-series";
import {
  positionReturnPct,
  type InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { cn } from "@/lib/utils";
import { useFormatCurrency } from "@/lib/use-currency";
import { useLocale, useT } from "@/lib/locale-context";

interface InvestmentPositionTileProps {
  item: InvestmentPositionItem;
  /** Absent for a holding with no linked instrument — it simply has no line. */
  series: InstrumentPriceSeries | undefined;
  range: PriceRange;
  onEdit: () => void;
}

/** The tile's two figures, what it is worth and what that made. */
const FIGURE =
  "whitespace-nowrap font-serif text-[length:min(1.5rem,var(--figure-fit))] font-semibold leading-none tabular-nums tracking-[-0.03em]";

/** How wide one character of the condensed face is, in ems, with its sign. */
const GLYPH = 0.5;

/**
 * One position in a wallet, as a tile (the owner's pick, November 2026, the
 * phone's tile at every width): its mark and its name, what it is worth in
 * the figure face over what went into it, then what that made, in euros and
 * as large as the value (the owner's ask, December 2026), its percentage
 * beside it. The instrument's price over the chosen range is a faint grey
 * line at the foot, with its move in percent at the line's end.
 *
 * It replaced a row of three labelled figures beside a coloured price line.
 * The line is grey now: coloured, it said "up" in green beside a holding
 * that had lost money, because the price of a share and what someone made
 * buying it over time are two questions. Only the return is coloured.
 */
export function InvestmentPositionTile({
  item,
  series,
  range,
  onEdit,
}: InvestmentPositionTileProps) {
  const t = useT();
  const formatEuro = useFormatCurrency();
  const locale = useLocale();
  const isCrypto = isCryptoWallet(item.walletId);

  const priceLine = series?.[range];
  const hasPriceLine = (priceLine?.values.length ?? 0) > 1;
  // Null without a valuation of its own: no gain to speak of, in either unit.
  const returnPct = positionReturnPct(item);
  const value = formatEuro(item.marketValue);
  const gain =
    returnPct === null || item.needsShareCount
      ? null
      : formatSigned(item.gainLoss, formatEuro);
  // Both at one size, and whole however long: the longer one sets it.
  const longest = Math.max(value.length, gain?.length ?? 0);

  return (
    // The whole tile opens the position, as a ledger row does.
    <button
      type="button"
      onClick={onEdit}
      aria-label={t("wallets.editPosition", { name: item.name })}
      style={
        {
          "--figure-fit": `${(100 / (longest * GLYPH)).toFixed(2)}cqw`,
        } as CSSProperties
      }
      className={cn(
        "flex h-full min-h-[10rem] w-full min-w-0 flex-col rounded-card bg-muted/30 p-3.5 text-left",
        "transition-[background-color,scale] duration-press hover:bg-muted/60 active:scale-[0.99]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <span className="@container flex w-full min-w-0 flex-1 flex-col gap-3">
        <span className="flex min-w-0 flex-col gap-2.5 @[11rem]:flex-row @[11rem]:items-center">
          <InstrumentLogo
            symbol={item.instrumentSymbol}
            isin={item.isin}
            name={item.name}
            fallbackIcon={item.icon}
            className="size-8 shrink-0"
          />
          <span className="line-clamp-2 min-w-0 text-sm font-semibold leading-tight">
            {item.name}
          </span>
        </span>

        <span className="mt-auto flex min-w-0 flex-col gap-1">
          {item.needsShareCount ? (
            <span className="text-xs font-medium text-foreground">
              {isCrypto
                ? t("wallets.addBtcForValue")
                : t("wallets.addSharesForValue")}
            </span>
          ) : (
            <span className={cn(FIGURE, "privacy-amount")}>{value}</span>
          )}
          <span className="truncate text-xs text-muted-foreground">
            {t("wallets.invested")}{" "}
            <span className="privacy-amount tabular-nums">
              {formatEuro(item.totalInvested)}
            </span>
            {isCrypto && item.shareCount !== null && item.shareCount > 0
              ? ` · ${formatBtcAmount(item.shareCount, locale)}`
              : null}
          </span>
        </span>

        {/* Its room kept when there is no gain to say, and the line's under
            it, so the figures of tiles side by side sit on one level. */}
        <span
          className={cn(
            "flex min-h-[2.625rem] min-w-0 flex-col gap-1 @[11rem]:min-h-6 @[11rem]:flex-row @[11rem]:items-baseline @[11rem]:justify-between @[11rem]:gap-2",
            item.gainLoss > 0 && "text-success",
            item.gainLoss < 0 && "text-destructive",
            item.gainLoss === 0 && "text-muted-foreground",
          )}
        >
          {gain !== null ? (
            <>
              <span className={cn(FIGURE, "privacy-amount")}>{gain}</span>
              <span className="privacy-amount text-sm font-semibold leading-none tabular-nums">
                {formatSignedPercent(returnPct, locale)}
              </span>
            </>
          ) : null}
        </span>
      </span>

      {/* The line's own figure sits at its end, in the line's grey: the
          price's move, not the holder's return. */}
      <span className="mt-3 flex h-6 w-full items-center gap-2">
        {hasPriceLine ? (
          <>
            <span className="block min-w-0 flex-1">
              <Sparkline
                values={priceLine!.values}
                height={24}
                fluid
                colorVar="--muted-foreground"
                className="opacity-60"
              />
            </span>
            {priceLine!.changePct !== null ? (
              <span
                title={t("wallets.priceMove", {
                  change: formatSignedPercent(priceLine!.changePct, locale),
                })}
                className="shrink-0 text-[11px] tabular-nums text-muted-foreground"
              >
                <span className="sr-only">
                  {t("wallets.priceMove", {
                    change: formatSignedPercent(priceLine!.changePct, locale),
                  })}
                </span>
                <span aria-hidden>
                  {formatSignedPercent(priceLine!.changePct, locale)}
                </span>
              </span>
            ) : null}
          </>
        ) : null}
      </span>
    </button>
  );
}
