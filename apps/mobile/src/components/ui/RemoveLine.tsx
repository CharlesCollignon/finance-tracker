import { Ionicons } from "@expo/vector-icons";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { COLORS, ICON } from "@/theme/tokens";

/**
 * Taking away what is on the screen, at the end of it and in words: quiet,
 * on a line of its own, and always asked again before anything goes.
 */
export function RemoveLine({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Press
      feel="row"
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      className="min-h-11 flex-row items-center gap-2 self-start"
    >
      <Ionicons
        name="trash-outline"
        size={ICON.md}
        color={COLORS.destructive}
      />
      <Text className="shrink font-medium text-destructive">{label}</Text>
    </Press>
  );
}
