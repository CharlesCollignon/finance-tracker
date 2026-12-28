import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";

interface ChoiceChipsProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** What the group chooses, read before the chips. */
  label: string;
  /**
   * The chips fill the row between them, for two or three choices that
   * belong side by side: monthly, weekly, yearly. On a narrow phone, or with
   * large text, the last goes under rather than being cut.
   */
  fill?: boolean;
  className?: string;
}

/**
 * Two to four choices laid out rather than hidden behind a sheet — the web's
 * `ChoiceChips`. Selected is the foreground fill, as on every chip in the
 * app; the forms had been filling it gold.
 *
 * Wrapping rather than scrolling: a form's choice is read whole, and a
 * fourth option hidden off the edge would never be seen.
 */
export function ChoiceChips<T extends string>({
  options,
  value,
  onChange,
  label,
  fill = false,
  className,
}: ChoiceChipsProps<T>) {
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
              "min-h-12 min-w-12 max-w-full items-center justify-center rounded-full py-2",
              fill ? "grow px-3" : "px-4",
              selected ? "bg-foreground" : "bg-well",
            )}
          >
            <Text
              className={cn(
                "text-center text-[15px] font-medium",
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
