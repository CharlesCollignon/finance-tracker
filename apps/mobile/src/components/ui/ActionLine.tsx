import Ionicons from "@expo/vector-icons/Ionicons";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { COLORS, ICON } from "@/theme/tokens";

/**
 * Something else that can be done to what is on the screen, on a line of its
 * own: a mark and a few words, quieter than a button.
 */
export function ActionLine({
  icon,
  label,
  danger = false,
  expanded,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  /** It takes something away. */
  danger?: boolean;
  /** Set when the line opens what stands under it. */
  expanded?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Press
      feel="row"
      accessibilityRole="button"
      accessibilityState={{ disabled, expanded }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-12 flex-row items-center gap-3 self-start",
        disabled && "opacity-50",
      )}
    >
      <Ionicons
        name={icon}
        size={ICON.md}
        color={danger ? COLORS.destructive : COLORS.foreground}
      />
      <Text
        className={cn("shrink font-medium", danger && "text-destructive")}
      >
        {label}
      </Text>
    </Press>
  );
}
