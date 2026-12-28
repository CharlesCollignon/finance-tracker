import { useState } from "react";
import { View, type GestureResponderEvent } from "react-native";
import type { PulseDay } from "@finance/core/calendar";

import { useHeadSurface } from "@/components/ui/Screen";

const HEIGHT = 64;

/**
 * The month as a strip on the calendar's head: one bar a day, as tall as
 * what left the account, a dot where money came in, the days ahead fainter
 * for what is still planned.
 *
 * It is read as Mois' line is: a finger along it puts the day's own figure
 * in the head and lights the day in the grid, and lifting it picks that day.
 * The grid, which offers every day too, stays the way in for a screen
 * reader, so the strip keeps out of its path.
 */
export function MonthStrip({
  days,
  selectedDate,
  focusDate,
  onFocus,
  onSelect,
}: {
  days: readonly PulseDay[];
  selectedDate: string;
  /** The day under the finger. */
  focusDate: string | null;
  onFocus: (date: string | null) => void;
  onSelect: (date: string) => void;
}) {
  const { ink } = useHeadSurface();
  const [width, setWidth] = useState(0);
  const scale = Math.max(
    1,
    ...days.map((day) => Math.max(day.outflow, day.plannedOutflow)),
  );

  // The bars are out of touch's way, so the position is the strip's own.
  function dayAt(event: GestureResponderEvent): PulseDay | null {
    if (width === 0 || days.length === 0) {
      return null;
    }
    const index = Math.floor(
      (event.nativeEvent.locationX / width) * days.length,
    );
    return days[Math.min(days.length - 1, Math.max(0, index))] ?? null;
  }

  function follow(event: GestureResponderEvent) {
    const day = dayAt(event);
    if (day && day.date !== focusDate) {
      onFocus(day.date);
    }
  }

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: HEIGHT }}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={follow}
      onResponderMove={follow}
      onResponderRelease={(event) => {
        const day = dayAt(event);
        onFocus(null);
        if (day) {
          onSelect(day.date);
        }
      }}
      onResponderTerminate={() => onFocus(null)}
    >
      <View
        pointerEvents="none"
        style={{ flex: 1, flexDirection: "row", alignItems: "flex-end", gap: 3 }}
      >
        {days.map((day) => {
          const planned = day.outflow === 0 ? day.plannedOutflow : 0;
          const value = day.outflow || planned;
          const lit = day.date === (focusDate ?? selectedDate);
          const income = day.income > 0 || day.plannedIncome > 0;
          return (
            <View
              key={day.date}
              style={{
                flex: 1,
                height: "100%",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: 4,
              }}
            >
              {income ? (
                <View
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    backgroundColor: ink,
                    opacity: day.income > 0 ? 1 : 0.35,
                  }}
                />
              ) : null}
              <View
                style={{
                  width: "100%",
                  height: value > 0 ? Math.max(5, (value / scale) * 50) : 3,
                  borderRadius: value > 0 ? 3 : 1.5,
                  backgroundColor: ink,
                  opacity: lit ? 1 : value === 0 || planned > 0 ? 0.2 : 0.5,
                }}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}
