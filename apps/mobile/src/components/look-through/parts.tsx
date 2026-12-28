import type { ReactNode } from "react";
import { View } from "react-native";
import { formatPercentLabel } from "@finance/core/constants";
import { SECTOR_IDS, type SectorId } from "@finance/core/instrument-reading";
import { AXIS_COVERAGE_FLOOR } from "@finance/core/look-through";
import { INTL_LOCALES, type Locale } from "@finance/core/i18n/locale";
import type { Translate } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PageRow } from "@/components/pages/parts";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { figureStyle } from "@/theme/pages";

/**
 * What the look-through is drawn with on the phone: the part of a portfolio
 * not yet read, the tilt against the market, how much of a breakdown was
 * published. The web's twin is `components/finance/look-through/parts.tsx`.
 */

/** "34 %" from 0.34, through Intl and the catalogue. */
export function share(weight: number, locale: Locale): string {
  return formatPercentLabel(Math.round(weight * 100), locale);
}

/** One group of holdings the shares do not cover; drawn only when it has any. */
export function Uncovered({
  when,
  heading,
  body,
  rows,
  children,
}: {
  when: boolean;
  heading: string;
  body: string;
  rows: { positionId: string; name: string; value: number }[];
  children?: ReactNode;
}) {
  const formatEuro = useFormatCurrency();
  if (!when) {
    return null;
  }
  return (
    <View className="gap-3 rounded-card bg-well p-card">
      <View className="gap-1">
        <Text className="font-semibold">{heading}</Text>
        <Text variant="muted">{body}</Text>
      </View>
      <View>
        {rows.map((row) => (
          <PageRow
            key={row.positionId}
            surface={PHONE_PALETTE.sheet}
            name={row.name}
            amount={formatEuro(row.value)}
          />
        ))}
      </View>
      {children}
    </View>
  );
}

/** A region's share, and what it weighs against the market. */
export function Bias({
  label,
  share: weight,
  factor,
}: {
  label: string;
  share: number;
  factor: number | null;
}) {
  const t = useT();
  const locale = useLocale();
  return (
    <View className="min-w-0 flex-1 gap-1">
      <Text style={figureStyle(28)}>{share(weight, locale)}</Text>
      <Text className="text-sm font-medium">{label}</Text>
      {factor !== null && factor > 0 ? (
        <Text variant="micro">
          {/* Within a sixth of the market's weight is "in line": the
              reference is approximate itself. */}
          {Math.abs(factor - 1) < 0.15
            ? t("lookThrough.inLineWithMarket")
            : t("lookThrough.timesMarket", {
                factor: new Intl.NumberFormat(INTL_LOCALES[locale], {
                  maximumFractionDigits: factor < 10 ? 1 : 0,
                }).format(factor),
              })}
        </Text>
      ) : null}
    </View>
  );
}

/** Said out loud when a factsheet did not publish a full breakdown. */
export function PartialAxis({
  coverage,
  rows,
}: {
  coverage: number;
  rows: number;
}) {
  const t = useT();
  const locale = useLocale();
  if (rows === 0 || coverage >= AXIS_COVERAGE_FLOOR) {
    return null;
  }
  return (
    <Text className="text-sm text-warning">
      {t("lookThrough.caveats.partialAxis", {
        coverage: share(coverage, locale),
      })}
    </Text>
  );
}

/** A sector's name in the reader's language, or the label it came with. */
export function sectorLabel(t: Translate, id: string, fallback: string): string {
  return (SECTOR_IDS as readonly string[]).includes(id)
    ? t(`lookThrough.sectorLabels.${id as SectorId}`)
    : fallback;
}
