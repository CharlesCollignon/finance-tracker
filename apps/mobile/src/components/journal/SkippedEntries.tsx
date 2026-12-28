import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { View } from "react-native";
import { formatDayMonth } from "@finance/core/constants";

import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { unskipRecurringOccurrence } from "@/lib/mutations";
import type { SkippedOccurrence } from "@/lib/queries";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * The recurring entries taken out of this month, folded to one line until
 * asked: a decision made once and rarely gone back on.
 */
export function SkippedEntries({
  skipped,
}: {
  skipped: readonly SkippedOccurrence[];
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  async function restore(entry: SkippedOccurrence) {
    const result = await unskipRecurringOccurrence(
      entry.templateId,
      entry.occurredOn,
    );
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    // Written straight back by the restore itself, so every screen moves.
    toast(
      t("ledger.restored", { name: entry.name || t("ledger.recurringEntry") }),
      "success",
    );
  }

  if (skipped.length === 0) {
    return null;
  }
  return (
    <View>
      <Press
        feel="row"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        className="min-h-12 flex-row items-center gap-3"
      >
        <Text variant="muted" className="min-w-0 flex-1">
          {t("ledger.skippedCount", { count: skipped.length })}
        </Text>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={ICON.md}
          color={colors.mutedForeground}
        />
      </Press>
      {open ? (
        <View className="gap-1 pb-2">
          <Text variant="muted" className="text-xs">
            {t("ledger.skippedBody")}
          </Text>
          {skipped.map((entry) => (
            <View
              key={`${entry.templateId}:${entry.occurredOn}`}
              className="min-h-[60px] flex-row items-center gap-4 py-2"
            >
              <View className="min-w-0 flex-1">
                <Text className="font-medium">
                  {entry.name || t("ledger.recurringEntry")}
                </Text>
                <Text variant="muted" className="text-xs">
                  {formatDayMonth(entry.occurredOn, locale)}
                </Text>
              </View>
              <Button
                label={t("ledger.restore")}
                variant="secondary"
                size="sm"
                onPress={() => void restore(entry)}
              />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
