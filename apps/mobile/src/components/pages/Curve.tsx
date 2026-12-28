import { useMemo } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { usePagerGesture } from "@/components/pages/PagerContext";
import { hapticSelection } from "@/lib/haptics";
import { usePrivacy } from "@/providers/PrivacyProvider";

/** Room above and below, so a dot at the top or the foot stays round. */
const PAD_Y = 12;
/** Room either side, for the dots at the two ends. */
const PAD_X = 12;
const STROKE = 4;
const DOT = 7;

/**
 * The line a page is read along: solid as far as it has happened, dashed
 * after, with a band around it when there is one. A finger along it reads
 * each point out in the page's own figure; the page does not turn while it
 * does.
 *
 * Hidden along with the amounts it draws only in its scale: a line without
 * figures says nothing anyone could read, so it stays.
 */
export function Curve({
  values,
  low,
  high,
  known,
  restAt = known,
  width,
  height,
  ink,
  active,
  onActive,
  label,
  reading,
}: {
  values: readonly number[];
  /** The band's two edges, one value for each of the line's. */
  low?: readonly number[];
  high?: readonly number[];
  /** The last point that has happened; -1 when none has. */
  known: number;
  /** Where the dot stands with no finger on the line; `known` if left out. */
  restAt?: number;
  width: number;
  height: number;
  ink: string;
  /** The point under the finger. */
  active: number | null;
  onActive: (index: number | null) => void;
  /** What the line is, for a screen reader. */
  label: string;
  /** What is read now, for a screen reader. */
  reading: string;
}) {
  const pager = usePagerGesture();
  const { hidden } = usePrivacy();
  const last = Math.max(1, values.length - 1);

  const drawn = useMemo(() => {
    const all = [...values, ...(low ?? []), ...(high ?? [])];
    let min = Math.min(...all);
    let max = Math.max(...all);
    // A flat line still needs a height to be drawn in.
    if (max - min < 1) {
      min -= 1;
      max += 1;
    }
    const x = (index: number) => PAD_X + (index / last) * (width - PAD_X * 2);
    const y = (value: number) =>
      PAD_Y + ((max - value) / (max - min)) * (height - PAD_Y * 2);
    const path = (points: readonly number[], from: number, to: number) =>
      points
        .slice(from, to + 1)
        .map(
          (value, offset) =>
            `${offset === 0 ? "M" : "L"}${x(from + offset).toFixed(1)},${y(value).toFixed(1)}`,
        )
        .join(" ");
    const end = values.length - 1;
    return {
      x,
      y,
      zero: min < 0 && max > 0 ? y(0) : null,
      solid: known > 0 ? path(values, 0, known) : "",
      dashed: known < end ? path(values, Math.max(0, known), end) : "",
      band:
        low && high
          ? `${path(high, 0, end)} ${[...low]
              .map((value, index) => ({ value, index }))
              .reverse()
              .map(
                ({ value, index }) =>
                  `L${x(index).toFixed(1)},${y(value).toFixed(1)}`,
              )
              .join(" ")} Z`
          : "",
    };
  }, [values, low, high, known, width, height, last]);

  const reached = useSharedValue(-1);
  const scrub = useMemo(() => {
    const read = (index: number) => {
      void hapticSelection();
      onActive(index);
    };
    const letGo = () => onActive(null);
    const gesture = Gesture.Pan()
      .activeOffsetX([-5, 5])
      .failOffsetY([-14, 14])
      .onUpdate((event) => {
        const share = (event.x - PAD_X) / Math.max(1, width - PAD_X * 2);
        const index = Math.round(Math.min(1, Math.max(0, share)) * last);
        if (index !== reached.get()) {
          reached.set(index);
          scheduleOnRN(read, index);
        }
      })
      .onFinalize(() => {
        if (reached.get() !== -1) {
          reached.set(-1);
          scheduleOnRN(letGo);
        }
      });
    return pager ? gesture.blocksExternalGesture(pager) : gesture;
  }, [last, onActive, pager, reached, width]);

  if (values.length < 2 || width === 0) {
    return null;
  }
  const at = active ?? (restAt >= 0 ? restAt : null);

  function step(by: number) {
    const from = active ?? Math.max(0, restAt);
    onActive(Math.min(last, Math.max(0, from + by)));
  }

  return (
    <GestureDetector gesture={scrub}>
      <View
        collapsable={false}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: hidden ? "" : reading }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          step(event.nativeEvent.actionName === "increment" ? 1 : -1)
        }
        style={{ width, height }}
      >
        <Svg width={width} height={height}>
          {drawn.band ? (
            <Path d={drawn.band} fill={ink} fillOpacity={0.14} />
          ) : null}
          {drawn.zero !== null ? (
            <Line
              x1={0}
              x2={width}
              y1={drawn.zero}
              y2={drawn.zero}
              stroke={ink}
              strokeOpacity={0.35}
              strokeWidth={1}
            />
          ) : null}
          {drawn.solid ? (
            <Path
              d={drawn.solid}
              stroke={ink}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
          {drawn.dashed ? (
            <Path
              d={drawn.dashed}
              stroke={ink}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={low ? undefined : "1 9"}
              fill="none"
            />
          ) : null}
          {active !== null ? (
            <Line
              x1={drawn.x(active)}
              x2={drawn.x(active)}
              y1={0}
              y2={height}
              stroke={ink}
              strokeOpacity={0.35}
              strokeWidth={2}
            />
          ) : null}
          {at !== null ? (
            <Circle
              cx={drawn.x(at)}
              cy={drawn.y(values[at] ?? 0)}
              r={DOT}
              fill={ink}
            />
          ) : null}
        </Svg>
      </View>
    </GestureDetector>
  );
}
