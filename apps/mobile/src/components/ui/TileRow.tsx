import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { View } from "react-native";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * One thing among others like it that opens: what it is, what it is worth or
 * set to, and the chevron that says there is more behind it.
 *
 * The name takes the lines it needs and the figure is never cut: too long for
 * the two of them, the figure goes under the name.
 */
export function TileRow({
  name,
  amount,
  value,
  details,
  leading,
  label,
  faint = false,
  disabled,
  onPress,
}: {
  name: string;
  /** Money, blurred when amounts are hidden. */
  amount?: string;
  /** In the amount's place, what is not money: a language, a state. */
  value?: string;
  /** Under the name, each on lines of its own. */
  details?: readonly string[];
  leading?: ReactNode;
  /** Said by a screen reader in place of what is drawn. */
  label?: string;
  /** Put away, or paused: still there, and quieter than the others. */
  faint?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="min-h-16 flex-row items-center gap-3 rounded-card bg-well py-3 pl-[18px] pr-3"
    >
      {leading}
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row flex-wrap items-baseline gap-x-3">
          <Text
            className={cn(
              "shrink grow font-semibold",
              faint && "text-muted-foreground",
            )}
          >
            {name}
          </Text>
          {amount ? (
            <PrivateAmount
              numberOfLines={1}
              className="text-base font-semibold"
            >
              {amount}
            </PrivateAmount>
          ) : value ? (
            <Text variant="muted" className="text-base">
              {value}
            </Text>
          ) : null}
        </View>
        {(details ?? []).map((detail) => (
          <Text key={detail} variant="muted">
            {detail}
          </Text>
        ))}
      </View>
      <Ionicons
        name="chevron-forward"
        size={ICON.md}
        color={colors.mutedForeground}
      />
    </Press>
  );
}
