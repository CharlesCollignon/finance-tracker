import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipRowProps<T extends string> {
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** What the row filters, read before the chips by a screen reader. */
  label: string;
  className?: string;
}

/**
 * One choice among a few, as chips that go on to the next line.
 *
 * They ran along one line that scrolled sideways until December 2026: the
 * last ones were cut or out of sight, and a finger along them turned the
 * page. All of them are in view now. Where they would take four lines or
 * more, they belong in a sheet, not on a screen.
 */
export function ChipRow<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: ChipRowProps<T>) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className={cn("flex-row flex-wrap gap-2", className)}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Press
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => {
              if (!selected) {
                onChange(option.value);
              }
            }}
            className={cn(
              "min-h-11 max-w-full justify-center rounded-full px-4 py-2",
              selected ? "bg-foreground" : "bg-well",
            )}
          >
            <Text
              className={cn(
                "text-sm font-medium",
                selected ? "text-background" : "text-foreground",
              )}
            >
              {option.label}
            </Text>
          </Press>
        );
      })}
    </View>
  );
}
