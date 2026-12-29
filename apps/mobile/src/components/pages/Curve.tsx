import { useMemo } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { usePagerGesture } from "@/components/pages/PagerContext";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { PAGE } from "@/theme/pages";

/** What the first `count` layers add up to at one point. */
function stackAt(
  layers: readonly CurveLayer[],
  count: number,
  index: number,
): number {
  let sum = 0;
  for (let layer = 0; layer < count; layer += 1) {
    // One worth less than nothing (a home owing more than its price) has no
    // height to fill: the line itself comes down under the others.
    sum += Math.max(0, layers[layer]!.values[index] ?? 0);
  }
  return sum;
}

/** Room above and below, so a dot at the top or the foot stays round. */
const PAD_Y = 12;
/** The line starts under the page's words and ends where they may. */
const PAD_X = PAGE.gutter;
const STROKE = 4;
const DOT = 7;
const MARK = 4;

export interface CurveLayer {
  color: string;
  /** One for each of the line's; null where it is not known. */
  values: readonly (number | null)[];
}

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
  layers,
  marks,
  under = 0,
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
  /**
   * What the line adds up, filled under it from the bottom up, each in its
   * colour. The drawing then runs to the page's edges, and starts at zero.
   */
  layers?: readonly CurveLayer[];
  /** Points something happened on, or is to: a small dot on the line. */
  marks?: readonly number[];
  /** How far the drawing goes on under its zero, behind what covers it. */
  under?: number;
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
  const left = layers ? 0 : PAD_X;
  const run = width - left - PAD_X;

  const drawn = useMemo(() => {
    const all = [...values, ...(low ?? []), ...(high ?? [])];
    let min = Math.min(...all);
    let max = Math.max(...all);
    if (layers) {
      min = Math.min(0, min);
      values.forEach((_, index) => {
        max = Math.max(max, stackAt(layers, layers.length, index));
      });
    }
    // A flat line still needs a height to be drawn in.
    if (max - min < 1) {
      min -= 1;
      max += 1;
    }
    const x = (index: number) => left + (index / last) * run;
    // What is filled stands on the bottom of the drawing.
    const foot = layers ? under : PAD_Y;
    const y = (value: number) =>
      PAD_Y + ((max - value) / (max - min)) * (height - PAD_Y - foot);
    const path = (points: readonly number[], from: number, to: number) =>
      points
        .slice(from, to + 1)
        .map(
          (value, offset) =>
            `${offset === 0 ? "M" : "L"}${x(from + offset).toFixed(1)},${y(value).toFixed(1)}`,
        )
        .join(" ");
    const end = values.length - 1;
    /** A layer: along its top, on to the page's edge, and back under it. */
    const layerPath = (count: number) => {
      const edge = (upTo: number) =>
        values.map((_, index) => {
          const sum = stackAt(layers!, upTo, index);
          // Whichever is lowest goes on to the foot of the drawing.
          return { x: x(index), y: sum > 0 ? y(sum) : height };
        });
      const above = edge(count + 1);
      const below = edge(count);
      const points = [
        ...above,
        { x: width, y: above.at(-1)!.y },
        { x: width, y: below.at(-1)!.y },
        ...below.reverse(),
      ];
      return `M${points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" L")} Z`;
    };
    return {
      x,
      y,
      layers: (layers ?? []).map((layer, index) => ({
        color: layer.color,
        d: layerPath(index),
      })),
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
  }, [values, low, high, layers, under, known, width, height, left, run, last]);

  const reached = useSharedValue(-1);
  const scrub = useMemo(() => {
    const read = (index: number) => {
      onActive(index);
    };
    const letGo = () => onActive(null);
    const gesture = Gesture.Pan()
      .activeOffsetX([-5, 5])
      .failOffsetY([-14, 14])
      .onUpdate((event) => {
        const share = (event.x - left) / Math.max(1, run);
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
  }, [last, left, onActive, pager, reached, run]);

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
          {drawn.layers.map((layer) => (
            <Path key={layer.color} d={layer.d} fill={layer.color} />
          ))}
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
          {(marks ?? []).map((index) => (
            <Circle
              key={index}
              cx={drawn.x(index)}
              cy={drawn.y(values[index] ?? 0)}
              r={MARK}
              fill={ink}
            />
          ))}
        </Svg>
        {/* What follows the finger, over the drawing rather than in it: a
            shape that changes redraws the whole `Svg`, bands and all. */}
        {active !== null ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: drawn.x(active) - 1,
              top: 0,
              width: 2,
              height,
              backgroundColor: ink,
              opacity: 0.35,
            }}
          />
        ) : null}
        {at !== null ? (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: drawn.x(at) - DOT,
              top: drawn.y(values[at] ?? 0) - DOT,
              width: DOT * 2,
              height: DOT * 2,
              borderRadius: DOT,
              backgroundColor: ink,
            }}
          />
        ) : null}
      </View>
    </GestureDetector>
  );
}
