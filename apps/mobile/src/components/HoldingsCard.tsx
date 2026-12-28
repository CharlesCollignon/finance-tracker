import { useMemo, useState } from "react";
import { View } from "react-native";

import { formatPercentLabel } from "@finance/core/constants";
import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import {
  buildHoldingsOverview,
  type HoldingRow,
} from "@finance/core/holdings-overview";
import type { Key } from "@finance/core/i18n/t";
import {
  formatSignedPercent,
  PRICE_RANGES,
  type InstrumentPriceSeries,
  type PriceRange,
} from "@finance/core/instrument-price-series";
import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";

import { InstrumentLogo } from "@/components/InstrumentLogo";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Section } from "@/components/ui/Section";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";

const RANGE_KEYS: Record<PriceRange, Key> = {
  "1M": "mix.rangeMonth",
  "1Y": "mix.rangeYear",
  "5Y": "mix.rangeFive",
  ALL: "wallets.rangeAll",
};

/**
 * « Toutes vos lignes » — the web's `HoldingsCard`, from the same core
 * reading: every holding of every wallet in one list, largest first, which
 * Comptes, showing one account at a time, never puts side by side. Each is a
 * bar as long as its share of everything invested, with what it is worth,
 * what the holder has made on it, and what its instrument's price did over
 * the chosen range.
 *
 * Only the return is coloured: the price is the instrument's.
 */
export function HoldingsCard({
  portfolio,
  priceSeries,
}: {
  portfolio: InvestmentPortfolioSummary;
  /** What each held instrument's price did, keyed by symbol; empty until read. */
  priceSeries: Record<string, InstrumentPriceSeries>;
}) {
  const t = useT();
  const [range, setRange] = useState<PriceRange>("1Y");
  const overview = useMemo(
    () => buildHoldingsOverview(portfolio, priceSeries, range),
    [portfolio, priceSeries, range],
  );
  // A range no held instrument has a line for is offered greyed.
  const segments = useMemo(
    () =>
      PRICE_RANGES.map((candidate) => ({
        value: candidate,
        label: t(RANGE_KEYS[candidate]),
        disabled: !buildHoldingsOverview(portfolio, priceSeries, candidate)
          .hasPrices,
      })),
    [portfolio, priceSeries, t],
  );
  const anyPrices = segments.some((segment) => !segment.disabled);

  if (overview.rows.length === 0) {
    return null;
  }

  return (
    <Section title={t("wallets.holdingsTitle")}>
      {anyPrices ? (
        <SegmentedControl
          segments={segments}
          value={range}
          onChange={setRange}
          label={t("common.chartRange")}
        />
      ) : null}
      <View className="gap-2">
        {overview.rows.map((row) => (
          <Holding key={row.id} row={row} />
        ))}
      </View>
      <Text variant="muted">{t("wallets.holdingsNote")}</Text>
    </Section>
  );
}

function Holding({ row }: { row: HoldingRow }) {
  const t = useT();
  const locale = useLocale();
  const { hidden } = usePrivacy();
  const formatEuro = useFormatCurrency();
  const wallet = t(ENVELOPE_SHORT_KEYS[row.walletId]);
  const share =
    row.weight === null
      ? null
      : formatPercentLabel(Math.round(row.weight * 100), locale);
  const made = formatSignedPercent(row.returnPct, locale);
  const price = formatSignedPercent(row.priceChangePct, locale);
  return (
    <View
      accessible
      accessibilityLabel={[
        row.name,
        wallet,
        share === null ? null : t("wallets.holdingsShare", { share }),
        `${t("wallets.holdingsReturn")} ${made}`,
        `${t("wallets.holdingsPrice")} ${price}`,
      ]
        .filter(Boolean)
        .join(", ")}
      className="gap-3 overflow-hidden rounded-card bg-well p-4"
    >
      {/* Its share of everything invested. Hidden with the amounts, which
          it draws. */}
      {hidden ? null : (
        <View
          className="bg-foreground/10"
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${(row.weight ?? 0) * 100}%`,
          }}
        />
      )}
      <View className="flex-row items-center gap-3">
        <InstrumentLogo
          symbol={row.instrumentSymbol}
          isin={row.isin}
          name={row.name}
          fallbackIcon={row.icon}
        />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="font-semibold">{row.name}</Text>
          <Text variant="muted">
            {share === null || hidden ? wallet : `${wallet}, ${share}`}
          </Text>
        </View>
        <PrivateAmount numberOfLines={1} className="text-base font-semibold">
          {formatEuro(row.value)}
        </PrivateAmount>
      </View>
      <View className="flex-row flex-wrap justify-between gap-x-4 gap-y-1">
        <Text variant="muted">
          {`${t("wallets.holdingsReturn")}  `}
          <PrivateAmount
            className={cn(
              "text-sm font-semibold",
              (row.returnPct ?? 0) > 0
                ? "text-success"
                : (row.returnPct ?? 0) < 0
                  ? "text-destructive"
                  : "text-muted-foreground",
            )}
          >
            {made}
          </PrivateAmount>
        </Text>
        <Text variant="muted">
          {`${t("wallets.holdingsPrice")}  `}
          <Text className="text-sm font-medium tabular-nums text-muted-foreground">
            {price}
          </Text>
        </Text>
      </View>
    </View>
  );
}
