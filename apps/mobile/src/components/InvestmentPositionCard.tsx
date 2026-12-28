import { View } from "react-native";

import { formatSigned } from "@finance/core/amount-sign";
import {
  positionReturnPct,
  type InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { isCryptoWallet } from "@finance/core/crypto-holdings";
import {
  formatSignedPercent,
  type RangeSeries,
} from "@finance/core/instrument-price-series";

import { InstrumentLogo } from "@/components/InstrumentLogo";
import { PriceSparkline } from "@/components/PriceSparkline";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { figureStyle } from "@/theme/pages";
import { useThemeColors } from "@/theme/useThemeColors";
import { useLocale, useT } from "@/providers/LocaleProvider";

interface InvestmentPositionCardProps {
  item: InvestmentPositionItem;
  /** The instrument's own price over a year, once it has been read. */
  priceLine?: RangeSeries;
  onEdit: () => void;
}

/**
 * One wallet position as a block the width of the sheet (the owner's ask,
 * December 2026): its mark and name; what it is worth with what that made at
 * the end of the same line, in euros; what went into it with the same gain in
 * percent; and the instrument's price over a year, faint, at the foot.
 *
 * That line stays grey: coloured, it said "up" in green beside a holding that
 * had lost money, because the price of a share and what someone made buying
 * it over time are two questions. Only the return is coloured.
 */
export function InvestmentPositionCard({
  item,
  priceLine,
  onEdit,
}: InvestmentPositionCardProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const colors = useThemeColors();

  const isCrypto = isCryptoWallet(item.walletId);
  const hasLine = (priceLine?.values.length ?? 0) > 1;
  // Null without a valuation of its own: no gain to speak of, in either unit.
  const returnPct = positionReturnPct(item);
  const gainInk =
    returnPct === null || item.gainLoss === 0
      ? "text-muted-foreground"
      : item.gainLoss > 0
        ? "text-success"
        : "text-destructive";

  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={t("wallets.editPosition", { name: item.name })}
      onPress={onEdit}
      className="gap-4 rounded-card bg-well p-card"
    >
      <View className="flex-row items-center gap-3">
        <InstrumentLogo
          symbol={item.instrumentSymbol}
          isin={item.isin}
          name={item.name}
          fallbackIcon={item.icon}
        />
        <Text className="min-w-0 flex-1 font-semibold">{item.name}</Text>
      </View>

      <View className="gap-1">
        {item.needsShareCount ? (
          <Text className="text-sm font-medium text-primary-ink">
            {isCrypto
              ? t("wallets.addBtcForValue")
              : t("wallets.addSharesForValue")}
          </Text>
        ) : (
          <View className="flex-row items-baseline justify-between gap-4">
            <PrivateAmount
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
              className="shrink"
              style={figureStyle(36)}
            >
              {formatEuro(item.marketValue)}
            </PrivateAmount>
            {returnPct !== null ? (
              <PrivateAmount
                numberOfLines={1}
                className={cn("text-lg font-semibold", gainInk)}
              >
                {formatSigned(item.gainLoss, formatEuro)}
              </PrivateAmount>
            ) : null}
          </View>
        )}
        <View className="flex-row items-baseline justify-between gap-4">
          <Text variant="muted" className="shrink">
            {t("wallets.invested")}{" "}
            <PrivateAmount className="text-sm text-muted-foreground">
              {formatEuro(item.totalInvested)}
            </PrivateAmount>
          </Text>
          {returnPct !== null ? (
            <PrivateAmount
              numberOfLines={1}
              className={cn("text-sm font-medium", gainInk)}
            >
              {formatSignedPercent(returnPct, locale)}
            </PrivateAmount>
          ) : null}
        </View>
      </View>

      {hasLine ? (
        <View className="gap-1">
          <View className="h-10">
            <PriceSparkline
              values={priceLine!.values}
              color={colors.mutedForeground}
              style={{ left: 0, right: 0, top: 0, bottom: 0 }}
            />
          </View>
          {/* The line's own figure, in the line's grey: the price's move
              over the year, not the holder's return. */}
          {priceLine!.changePct !== null ? (
            <View className="flex-row justify-between gap-4">
              <Text variant="muted">{t("mix.priceYear")}</Text>
              <Text variant="muted" className="tabular-nums">
                {formatSignedPercent(priceLine!.changePct, locale)}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}
    </Press>
  );
}
