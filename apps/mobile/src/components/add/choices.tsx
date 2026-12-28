import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useThemeColors } from "@/theme/useThemeColors";

/**
 * A choice inside the Add sheet: a faint ground when idle, and once chosen
 * the colour of the kind of money being entered, so what has been decided
 * reads as belonging to this entry.
 */
export function Chip({
  label,
  selected,
  ink,
  onPress,
  className,
}: {
  label: string;
  selected: boolean;
  ink: string;
  onPress: () => void;
  className?: string;
}) {
  return (
    <Press
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={() => {
        if (!selected) {
          onPress();
        }
      }}
      style={selected ? { backgroundColor: ink } : undefined}
      className={cn(
        "min-h-11 items-center justify-center rounded-full",
        !selected && "bg-well",
        className ?? "px-4",
      )}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
        className={cn(
          "text-sm font-medium",
          selected ? "text-background" : "text-foreground",
        )}
      >
        {label}
      </Text>
    </Press>
  );
}

/**
 * Numbered cells seven to a row: the days of a month to pick one from, or
 * the 1–31 a recurring entry falls on. A cell that cannot be chosen (a day
 * still to come, for something that already happened) is drawn faint and
 * does nothing.
 */
export function DayCells({
  cells,
  selected,
  ink,
  marked,
  onPick,
  label,
}: {
  /** Null for an empty cell before the 1st, so weekdays line up. */
  cells: readonly ({ day: number; disabled?: boolean } | null)[];
  selected: number | null;
  ink: string;
  /** A day on a ground of its own rather than filled: today. */
  marked?: number | null;
  onPick: (day: number) => void;
  label: string;
}) {
  const colors = useThemeColors();
  const rows: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) {
    rows.push(cells.slice(i, i + 7));
  }
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="gap-1"
    >
      {rows.map((row, r) => (
        <View key={r} className="flex-row gap-1">
          {Array.from({ length: 7 }, (_, c) => {
            const cell = row[c] ?? null;
            if (!cell) {
              return <View key={c} className="h-11 flex-1" />;
            }
            const isSelected = cell.day === selected;
            const isMarked = cell.day === marked;
            return (
              <Press
                key={c}
                accessibilityRole="radio"
                accessibilityState={{
                  selected: isSelected,
                  disabled: cell.disabled,
                }}
                disabled={cell.disabled}
                onPress={() => onPick(cell.day)}
                style={{
                  backgroundColor: isSelected
                    ? ink
                    : isMarked
                      ? colors.secondary
                      : "transparent",
                }}
                className="h-11 flex-1 items-center justify-center rounded-control"
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  className={cn(
                    "tabular-nums",
                    isSelected && "font-semibold",
                  )}
                  style={{
                    color: isSelected
                      ? colors.background
                      : cell.disabled
                        ? `${colors.foreground}47`
                        : colors.foreground,
                  }}
                >
                  {cell.day}
                </Text>
              </Press>
            );
          })}
        </View>
      ))}
    </View>
  );
}
