import { useState } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { formatSigned } from "@finance/core/amount-sign";
import { formatSignedPercentOf } from "@finance/core/constants";
import type { UpcomingInvestment } from "@finance/core/investment-upcoming";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { FadeIn } from "@/components/motion/FadeIn";
import { cn } from "@/lib/cn";
import { hapticLight } from "@/lib/haptics";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { ICON, TYPE } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";
import { heroLabelFace } from "@/theme/design-blocks";

/**
 * Every placement at once, in two lines at the top of the screen: what it is
 * worth today and what that has made. The holdings under it are what the
 * screen is for (the owner's ask, December 2026), so the rest — what was put
 * in as a bar, the savings beside it, the months running, what goes in next
 * — waits behind a press and unfolds in place.
 */
export function PlacementsSummary({
  marketValue,
  invested,
  gainLoss,
  hasMarketValue,
  savingsTotal,
  streak,
  next,
  monthly,
}: {
  /** What the investment accounts are worth. */
  marketValue: number;
  /** What was put into them. */
  invested: number;
  gainLoss: number;
  /** Whether any price was read: without one, there is no gain to speak of. */
  hasMarketValue: boolean;
  /** The savings accounts beside them, said under the bar. */
  savingsTotal: number;
  /** Months running with a contribution. */
  streak: number;
  /** The next contribution the recurring entries call for. */
  next: UpcomingInvestment | null;
  /** What the recurring entries put in each month, every account together. */
  monthly: number;
}) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);

  const showGain = hasMarketValue && gainLoss !== 0 && invested > 0;
  const up = gainLoss > 0;
  const returnShare = invested > 0 ? gainLoss / invested : 0;
  // The bar is the larger of the two, full: what was put in, then what it
  // earned on top — or, at a loss, what is left of what was put in.
  const whole = Math.max(marketValue, invested, 1);
  const base = Math.min(marketValue, invested) / whole;
  const extra = Math.abs(marketValue - invested) / whole;
  const hasMore =
    invested > 0 || savingsTotal > 0 || streak > 0 || next !== null || monthly > 0;

  return (
    <Card accent className="gap-4 px-4 py-3">
      <Pressable
        disabled={!hasMore}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => {
          void hapticLight();
          setOpen((shown) => !shown);
        }}
        className="flex-row items-center gap-3 active:opacity-70"
      >
        <View className="min-w-0 flex-1">
          <Text variant="muted" className="text-xs" style={heroLabelFace()}>
            {t("wallets.summaryTitle")}
          </Text>
          <AnimatedAmount
            value={marketValue}
            startFrom={0}
            format={formatEuro}
            style={[TYPE.figure, { fontSize: 20 }]}
            numberOfLines={1}
            adjustsFontSizeToFit
          />
        </View>
        {showGain ? (
          <View className="items-end">
            <PrivateAmount
              className={cn(
                "text-sm font-semibold",
                up ? "text-success" : "text-destructive",
              )}
            >
              {formatSigned(gainLoss, formatEuro)}
            </PrivateAmount>
            <PrivateAmount
              className={cn(
                "text-xs font-medium",
                up ? "text-success" : "text-destructive",
              )}
            >
              {formatSignedPercentOf(returnShare, locale)}
            </PrivateAmount>
          </View>
        ) : null}
        {hasMore ? (
          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={ICON.md}
            color={colors.mutedForeground}
          />
        ) : null}
      </Pressable>

      {open ? (
        <FadeIn>
          <View className="gap-4">
            {invested > 0 ? (
              <View className="gap-2">
                <View className="h-2 flex-row overflow-hidden rounded-full bg-muted">
                  <View
                    className="bg-foreground/45"
                    style={{ width: `${base * 100}%` }}
                  />
                  {showGain ? (
                    <View
                      className={up ? "bg-success" : "bg-destructive/60"}
                      style={{ width: `${extra * 100}%` }}
                    />
                  ) : null}
                </View>
                <PrivateAmount className="text-xs text-muted-foreground">
                  {`${formatEuro(invested)} ${t("wallets.investedSuffix")}`}
                </PrivateAmount>
              </View>
            ) : null}

            {savingsTotal > 0 ? (
              <PrivateAmount className="text-xs text-muted-foreground">
                {t("wallets.summarySavings", {
                  amount: formatEuro(savingsTotal),
                  total: formatEuro(savingsTotal + marketValue),
                })}
              </PrivateAmount>
            ) : null}

            {streak > 0 || next || monthly > 0 ? (
              <View className="gap-2.5 border-t border-border pt-4">
                {streak > 0 ? (
                  <View className="flex-row items-center gap-2.5">
                    <View className="h-7 w-7 items-center justify-center rounded-full bg-primary">
                      <Ionicons
                        name="flame"
                        size={ICON.sm}
                        color={colors.primaryForeground}
                      />
                    </View>
                    <Text className="min-w-0 flex-1 text-sm font-medium">
                      {t("wallets.contributionStreak", { count: streak })}
                    </Text>
                  </View>
                ) : null}
                {next ? (
                  <View className="flex-row items-center gap-2.5">
                    <View className="h-7 w-7 items-center justify-center rounded-full bg-muted">
                      <Ionicons
                        name="calendar-outline"
                        size={ICON.sm}
                        color={colors.foreground}
                      />
                    </View>
                    <PrivateAmount className="min-w-0 flex-1 text-sm">
                      {t("wallets.nextContributionOn", {
                        date: next.dateLabel,
                        amount: formatEuro(next.amount),
                      })}
                    </PrivateAmount>
                  </View>
                ) : null}
                {monthly > 0 ? (
                  <View className="flex-row items-center gap-2.5">
                    <View className="h-7 w-7 items-center justify-center rounded-full bg-muted">
                      <Ionicons
                        name="repeat"
                        size={ICON.sm}
                        color={colors.foreground}
                      />
                    </View>
                    <PrivateAmount className="min-w-0 flex-1 text-sm">
                      {`${formatEuro(monthly)} ${t("wallets.perMonth")}`}
                    </PrivateAmount>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>
        </FadeIn>
      ) : null}
    </Card>
  );
}
