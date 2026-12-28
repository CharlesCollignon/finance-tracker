import { useState } from "react";
import { View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";

import { monthLong } from "@finance/core/i18n/calendar-names";
import { weeklyRecapLines, type WeeklyRecap } from "@finance/core/weekly-recap";

import { FADE_IN, FADE_OUT } from "@/components/motion/fade";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { MASK } from "@/lib/blur-text";
import { dismissWeeklyRecap } from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";

/**
 * Monday's recap: the push opened, in the same sentences, one to a line, as
 * the web's own card. Put away with « Vu », for the week and on every
 * device.
 */
export function WeeklyRecapCard({ recap }: { recap: WeeklyRecap }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const { hidden } = usePrivacy();
  const reduceMotion = useReducedMotion();
  const [gone, setGone] = useState(false);

  if (gone) {
    return null;
  }

  const lines = weeklyRecapLines(recap, {
    t,
    formatMoney: (amount) => (hidden ? MASK : format(amount)),
    previousMonthName: monthLong(recap.monthSoFar.previousMonth, locale),
  });

  return (
    <Animated.View
      entering={reduceMotion ? undefined : FADE_IN}
      exiting={reduceMotion ? undefined : FADE_OUT}
      className="gap-4 rounded-card bg-well p-card"
    >
      <View className="gap-3">
        <Text accessibilityRole="header" className="text-xl font-semibold">
          {t("recap.title")}
        </Text>
        {lines.map((line) => (
          <Text key={line}>{line}</Text>
        ))}
      </View>
      <Button
        label={t("recap.dismiss")}
        variant="secondary"
        className="self-start"
        onPress={() => {
          setGone(true);
          void dismissWeeklyRecap(recap.weekOf, locale);
        }}
      />
    </Animated.View>
  );
}
