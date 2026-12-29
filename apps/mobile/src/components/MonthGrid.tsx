import { useState } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import { formatMonthLabel, getCurrentMonth } from "@finance/core/constants";
import { monthShort } from "@finance/core/i18n/calendar-names";
import { EntrySheet } from "@/components/sheet/EntrySheet";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useThemeColors } from "@/theme/useThemeColors";
import { ICON } from "@/theme/tokens";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * A year of months, opened from a month's name: one tap to any of them, so
 * going back to January is not eight presses of an arrow.
 */
export function MonthGrid({
  open,
  year,
  month,
  onClose,
  onPick,
}: {
  open: boolean;
  year: number;
  month: number;
  onClose: () => void;
  onPick: (year: number, month: number) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const current = getCurrentMonth();
  // The year turned to, for as long as the sheet is open on this one.
  const [turned, setTurned] = useState<number | null>(null);
  const shownYear = turned ?? year;

  function close() {
    setTurned(null);
    onClose();
  }

  return (
    <EntrySheet
      visible={open}
      title={t("common.pickAMonth")}
      closeLabel={t("common.close")}
      onClose={close}
    >
      <View className="gap-4 pb-2 pt-1">
        <View className="flex-row items-center justify-between">
          <Turn
            icon="chevron-back"
            label={t("common.previousYear")}
            onPress={() => setTurned(shownYear - 1)}
          />
          <Text className="text-xl font-semibold tabular-nums">
            {String(shownYear)}
          </Text>
          <Turn
            icon="chevron-forward"
            label={t("common.nextYear")}
            onPress={() => setTurned(shownYear + 1)}
          />
        </View>
        <View className="-m-1 flex-row flex-wrap">
          {Array.from({ length: 12 }, (_, index) => index + 1).map((m) => {
            const selected = shownYear === year && m === month;
            const isCurrent = shownYear === current.year && m === current.month;
            return (
              <View key={m} className="p-1" style={{ width: "33.333%" }}>
                <Press
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  accessibilityLabel={formatMonthLabel(shownYear, m, locale)}
                  onPress={() => {
                    setTurned(null);
                    onPick(shownYear, m);
                  }}
                  className={cn(
                    "min-h-[60px] items-center justify-center rounded-control",
                    selected ? "bg-foreground" : "bg-well",
                  )}
                >
                  <Text
                    className={cn(
                      "font-medium",
                      selected ? "text-background" : "text-foreground",
                    )}
                  >
                    {monthShort(m, locale)}
                  </Text>
                  {/* Below the word, which stays in the middle of its tile. */}
                  {isCurrent ? (
                    <View
                      className={cn(
                        "absolute bottom-2 h-1.5 w-1.5 rounded-full",
                        selected ? "bg-background" : "bg-primary",
                      )}
                    />
                  ) : null}
                </Press>
              </View>
            );
          })}
        </View>
      </View>
    </EntrySheet>
  );
}

function Turn({
  icon,
  label,
  onPress,
}: {
  icon: "chevron-back" | "chevron-forward";
  label: string;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full bg-well"
    >
      <Ionicons name={icon} size={ICON.lg} color={colors.foreground} />
    </Press>
  );
}
