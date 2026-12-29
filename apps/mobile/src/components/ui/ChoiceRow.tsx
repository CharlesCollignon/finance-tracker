import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * One answer among a few, as wide as the sheet: what it is, and what it does
 * when that needs saying. The mark before it says it is a choice, and which
 * one is made.
 */
export function ChoiceRow({
  label,
  hint,
  mark,
  selected,
  many = false,
  disabled,
  onPress,
}: {
  label: string;
  hint?: string;
  /** Before its name: an account's, a model's maker. */
  mark?: ReactNode;
  selected: boolean;
  /** A box to tick rather than one answer out of several. */
  many?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Press
      accessibilityRole={many ? "checkbox" : "radio"}
      accessibilityState={many ? { checked: selected, disabled } : { selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-14 flex-row items-center gap-3 rounded-control px-4 py-3",
        selected ? "bg-foreground/20" : "bg-well",
      )}
    >
      <Ionicons
        name={
          many
            ? selected
              ? "checkbox"
              : "square-outline"
            : selected
              ? "radio-button-on"
              : "radio-button-off"
        }
        size={ICON.lg}
        color={selected ? colors.foreground : colors.mutedForeground}
      />
      {mark}
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="font-medium">{label}</Text>
        {hint ? <Text variant="muted">{hint}</Text> : null}
      </View>
    </Press>
  );
}
