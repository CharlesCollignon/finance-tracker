import { Pressable, View } from "react-native";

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
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useThemeColors } from "@/theme/useThemeColors";
import { TYPE } from "@/theme/tokens";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { positionTile } from "@/theme/design-blocks";

interface InvestmentPositionCardProps {
  item: InvestmentPositionItem;
  /** The instrument's own price over a year, once it has been read. */
  priceLine?: RangeSeries;
  onEdit: () => void;
}

/**
 * One wallet position as a card the width of the screen (the owner's ask,
 * December 2026): its mark and name, what it is worth over what went
 * into it, what that made — in euros first, then in percent — and the
 * instrument's price over a year as a faint grey line at the foot.
 *
 * It replaced tiles two to a row, where a name was cut on two lines and
 * there was room for the percentage alone. The line stays grey: coloured,
 * it said "up" in green beside a holding that had lost money, because the
 * price of a share and what someone made buying it over time are two
 * questions. Only the return is coloured.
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
    // The whole card opens the position, as a ledger row does.
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("wallets.editPosition", { name: item.name })}
      onPress={onEdit}
      className="gap-3 overflow-hidden rounded-card border border-border bg-card/70 p-4 active:opacity-70"
      style={positionTile()}
    >
      <View className="flex-row items-center gap-3">
        <InstrumentLogo
          symbol={item.instrumentSymbol}
          fallbackIcon={item.icon}
        />
        <Text
          numberOfLines={2}
          className="min-w-0 flex-1 text-base font-semibold leading-tight"
        >
          {item.name}
        </Text>
      </View>

      <View className="flex-row items-end justify-between gap-3">
        <View className="min-w-0 flex-1 gap-0.5">
          {item.needsShareCount ? (
            <Text className="text-xs font-medium text-primary-ink">
              {isCrypto
                ? t("wallets.addBtcForValue")
                : t("wallets.addSharesForValue")}
            </Text>
          ) : (
            <PrivateAmount
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              style={TYPE.figure}
            >
              {formatEuro(item.marketValue)}
            </PrivateAmount>
          )}
          <Text variant="muted" numberOfLines={1} className="text-xs">
            {t("wallets.invested")}{" "}
            <PrivateAmount className="text-xs text-muted-foreground">
              {formatEuro(item.totalInvested)}
            </PrivateAmount>
          </Text>
        </View>
        {returnPct !== null ? (
          <View className="items-end gap-1">
            <PrivateAmount className={cn("text-base font-semibold", gainInk)}>
              {formatSigned(item.gainLoss, formatEuro)}
            </PrivateAmount>
            <View
              className={cn(
                "rounded-full px-2 py-0.5",
                item.gainLoss > 0
                  ? "bg-success/15"
                  : item.gainLoss < 0
                    ? "bg-destructive/15"
                    : "bg-foreground/10",
              )}
            >
              <PrivateAmount className={cn("text-xs font-semibold", gainInk)}>
                {formatSignedPercent(returnPct, locale)}
              </PrivateAmount>
            </View>
          </View>
        ) : null}
      </View>

      {hasLine ? (
        <View className="h-8 flex-row items-center gap-2">
          <View className="h-8 flex-1">
            <PriceSparkline
              values={priceLine!.values}
              color={colors.mutedForeground}
              style={{ left: 0, right: 0, top: 0, bottom: 0 }}
            />
          </View>
          {/* The line's own figure, in the line's grey: the price's move
              over the year, not the holder's return. */}
          {priceLine!.changePct !== null ? (
            <Text
              variant="micro"
              className="tabular-nums"
              accessibilityLabel={t("wallets.priceMove", {
                change: formatSignedPercent(priceLine!.changePct, locale),
              })}
            >
              {formatSignedPercent(priceLine!.changePct, locale)}
            </Text>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
