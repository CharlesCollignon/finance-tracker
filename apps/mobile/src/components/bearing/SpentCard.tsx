import { View } from "react-native";
import {
  formatMonthLabel,
  formatPercentLabel,
  shiftMonth,
} from "@finance/core/constants";
import { monthShort } from "@finance/core/i18n/calendar-names";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { MyShareToggle } from "@/components/bearing/MyShareToggle";
import { BarSeries } from "@/components/charts/BarSeries";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import type { HomeMonth } from "@/lib/home-data";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { TYPE } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * What the month spent, against the one before at the same day, and the six
 * months it comes at the end of.
 */
export function SpentCard({ data }: { data: HomeMonth }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const colors = useThemeColors();
  const { spent, myShare } = data;
  const current = data.balance.period === "current";
  const previous = shiftMonth(data.year, data.month, -1);
  const previousLabel = formatMonthLabel(previous.year, previous.month, locale);

  const comparison = (() => {
    if (spent.previous === null || spent.previous === 0) {
      return null;
    }
    const difference = spent.total - spent.previous;
    if (Math.abs(difference) < 1) {
      return {
        text: t("bearingMonth.spentSame", { month: previousLabel }),
        better: true,
      };
    }
    const amount = format(Math.abs(difference));
    const key =
      difference < 0
        ? current
          ? "bearingMonth.spentLessSoFar"
          : "bearingMonth.spentLess"
        : current
          ? "bearingMonth.spentMoreSoFar"
          : "bearingMonth.spentMore";
    return {
      text: t(key, { amount, month: previousLabel }),
      better: difference < 0,
    };
  })();

  return (
    <Section
      title={t("bearingMonth.spent")}
      action={myShare ? <MyShareToggle /> : null}
      gap={20}
    >
      <View style={{ gap: 6 }}>
        <AnimatedAmount
          value={spent.total}
          startFrom={0}
          format={format}
          style={TYPE.figure}
          numberOfLines={1}
          adjustsFontSizeToFit
        />
        {comparison ? (
          <PrivateAmount
            className={
              comparison.better
                ? "text-sm text-success"
                : "text-sm text-muted-foreground"
            }
          >
            {comparison.text}
          </PrivateAmount>
        ) : null}
        {myShare?.on && myShare.part !== null ? (
          <Text variant="muted">
            {t("space.myShareCaption", {
              part: formatPercentLabel(myShare.part * 100, locale),
            })}
          </Text>
        ) : null}
      </View>
      <BarSeries
        bars={spent.trend.map((point) => {
          const [year, month] = point.monthKey.split("-").map(Number);
          return {
            key: point.monthKey,
            label: monthShort(month!, locale),
            name: formatMonthLabel(year!, month!, locale),
            value: point.total,
          };
        })}
        color={colors.primary}
        lit={`${data.year}-${String(data.month).padStart(2, "0")}`}
        height={112}
      />
    </Section>
  );
}
