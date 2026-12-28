import { useState } from "react";
import { Pressable, View, type LayoutChangeEvent } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { useThemeColors } from "@/theme/useThemeColors";
import { RADIUS } from "@/theme/tokens";
import { DURATION } from "@finance/core/motion";

export interface Segment<T extends string> {
  value: T;
  /** A word at most: every segment has the same share of the width. */
  label: string;
  /** A range with nothing to draw is shown, not hidden: its absence is data. */
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (next: T) => void;
  /** Names the set for a screen reader — "Chart range". */
  label: string;
  /** What the pill is filled with, when the choice has a colour of its own. */
  ink?: string;
  className?: string;
}

/** `p-1`, round the segments. */
const INSET = 4;

/**
 * The range picker, as one control rather than a row of buttons.
 *
 * The selection is a single pill that slides between positions instead of a
 * background appearing and disappearing per item: the movement is what says
 * the segments are one set of alternatives, and it costs one shared value.
 *
 * Ranges that cannot be drawn stay in place, dimmed. Removing them would make
 * the control change width as history accumulates, and a control that moves
 * under the thumb is worse than one with a greyed option in it.
 */
export function SegmentedControl<T extends string>({
  segments,
  value,
  onChange,
  label,
  ink,
  className,
}: SegmentedControlProps<T>) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);

  const index = Math.max(
    0,
    segments.findIndex((segment) => segment.value === value),
  );
  // A segment is a share of what is inside the track's own margin.
  const slot = width > 0 ? (width - INSET * 2) / segments.length : 0;

  // withTiming defaults to ReduceMotion.System, so the pill simply appears in
  // its new place when the user has asked for less motion.
  const offset = useDerivedValue(() =>
    withTiming(index * slot, { duration: DURATION.press }),
  );
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  function onLayout(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width);
  }

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={onLayout}
      className={cn(
        "flex-row rounded-full bg-well p-1",
        className,
      )}
    >
      {slot > 0 ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: INSET,
              bottom: INSET,
              left: INSET,
              width: slot,
              borderRadius: RADIUS.pill,
              backgroundColor: ink ?? colors.foreground,
            },
            pill,
          ]}
        />
      ) : null}

      {segments.map((segment) => {
        const selected = segment.value === value;
        return (
          <Pressable
            hitSlop={8}
            key={segment.value}
            accessibilityRole="tab"
            accessibilityLabel={segment.label}
            accessibilityState={{ selected, disabled: segment.disabled }}
            disabled={segment.disabled}
            // Pressing the segment already in force is not a change, so it
            // does not report one — the same guard the web twin has.
            onPress={() => {
              if (selected) return;
              onChange(segment.value);
            }}
            className="min-h-11 flex-1 items-center justify-center px-0.5"
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              // Four side by side leave no room for larger words.
              maxFontSizeMultiplier={segments.length > 3 ? 1 : 1.15}
              className={cn(
                "font-semibold",
                // Four words or more, and the longest still whole.
                segments.length > 3 ? "text-[13px]" : "text-sm",
                selected ? "text-background" : "text-foreground",
                segment.disabled && "opacity-40",
              )}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
