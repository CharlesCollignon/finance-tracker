import type { ReactNode } from "react";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * One choice in a picker sheet: a tile of its own, whole whatever its name's
 * length, and the ink's own ground once chosen — as an account's tile and a
 * chip are.
 */
export function PickerOptionRow({
  label,
  selected,
  onPress,
  leading,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Drawn before the name, in the ink the tile is written in. */
  leading?: (ink: string) => ReactNode;
}) {
  const colors = useThemeColors();

  return (
    <Press
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(
        "min-h-14 flex-1 flex-row items-center gap-2.5 rounded-control px-3.5 py-2.5",
        selected ? "bg-foreground" : "bg-well",
      )}
    >
      {leading?.(selected ? colors.background : colors.foreground)}
      <Text
        className={cn(
          "min-w-0 flex-1 text-[15px] font-medium",
          selected ? "text-background" : "text-foreground",
        )}
      >
        {label}
      </Text>
    </Press>
  );
}

/** The width of one cell in a picker grid of `columns`. */
export function cellWidth(columns: 1 | 2 | 3): `${number}%` {
  return columns === 3 ? "33.333%" : columns === 2 ? "50%" : "100%";
}
