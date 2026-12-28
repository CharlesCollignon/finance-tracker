import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import type { Surface } from "@finance/core/phone-palettes";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import {
  figureInset,
  figureSize,
  figureStyle,
  PAGE,
} from "@/theme/pages";

/** How far the figure shrinks, and how far up it goes, as the sheet rises. */
const SHRINK = 0.45;
/** Up to where its middle is that of the row the orb is in. */
const RISE =
  PAGE.figureTop +
  (PAGE.figureHeight * (1 - SHRINK)) / 2 -
  (PAGE.titleTop + PAGE.titleHeight / 2);

/**
 * A page at rest: its name, one figure as large as the screen takes, a line
 * under it, and what is drawn below. The sheet coming up takes the name and
 * the drawing away and leaves the figure, small, above it.
 *
 * Pressing the figure hides every amount in the app, and shows them again.
 */
export function PageFace({
  surface,
  progress,
  raised,
  top,
  width,
  title,
  value,
  format,
  reading,
  line,
  children,
}: {
  surface: Surface;
  /** The sheet's, 0 to 1. None on Patrimoine, whose cards cover the page. */
  progress?: SharedValue<number>;
  /** Something covers the page: only the figure still answers. */
  raised: boolean;
  /** Under the status bar. */
  top: number;
  width: number;
  title: ReactNode;
  /** Null while it loads. */
  value: number | null;
  format: (value: number) => string;
  /** The figure under the finger, in place of the page's own. */
  reading?: number | null;
  line: ReactNode;
  children?: ReactNode;
}) {
  const t = useT();
  const { hidden, toggle } = usePrivacy();
  const room = width - PAGE.gutter * 2;
  // One size whatever the finger reads, so the figure does not breathe.
  const size = figureSize(format(value ?? 0), room);
  const style = [figureStyle(size), { color: surface.ink }];

  const still = useSharedValue(0);
  const rise = progress ?? still;
  const leave = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - 2 * rise.get()),
  }));
  const shrink = useAnimatedStyle(() => ({
    transform: [
      { translateY: -RISE * rise.get() },
      { scale: 1 - SHRINK * rise.get() },
    ],
  }));

  return (
    <View className="absolute inset-0" pointerEvents="box-none">
      <Animated.View
        pointerEvents={raised ? "none" : "box-none"}
        style={[
          {
            position: "absolute",
            left: PAGE.gutter,
            // The orb is the pager's, at the end of this row.
            right: PAGE.gutter + 48,
            top: top + PAGE.titleTop,
            height: PAGE.titleHeight,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
          },
          leave,
        ]}
      >
        {title}
      </Animated.View>

      <Animated.View
        style={[
          {
            position: "absolute",
            left: PAGE.gutter + figureInset(size),
            top: top + PAGE.figureTop,
            height: PAGE.figureHeight,
            justifyContent: "center",
            transformOrigin: "left top",
          },
          shrink,
        ]}
      >
        {value === null ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityHint={
              hidden ? t("common.showAmounts") : t("common.hideAmounts")
            }
            onPress={() => toggle()}
          >
            {reading === null || reading === undefined ? (
              <AnimatedAmount
                value={value}
                format={format}
                style={style}
                numberOfLines={1}
                maxFontSizeMultiplier={1}
              />
            ) : (
              <PrivateAmount
                style={style}
                numberOfLines={1}
                maxFontSizeMultiplier={1}
              >
                {format(reading)}
              </PrivateAmount>
            )}
          </Pressable>
        )}
      </Animated.View>

      <Animated.View
        pointerEvents={raised ? "none" : "box-none"}
        style={[{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }, leave]}
      >
        <View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{
            position: "absolute",
            left: PAGE.gutter,
            right: PAGE.gutter,
            top: top + PAGE.lineTop,
          }}
        >
          <Text
            // Two lines, the graph being right under them: longer closes up.
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            maxFontSizeMultiplier={1.15}
            className="font-medium"
            style={{ fontSize: 18, lineHeight: 23, color: surface.ink }}
          >
            {line}
          </Text>
        </View>
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: top + PAGE.graphTop,
          }}
        >
          {children}
        </View>
      </Animated.View>
    </View>
  );
}

/** A page's name, or a button that opens something when it can be changed. */
export function PageTitle({
  label,
  ink,
  onPress,
  hint,
}: {
  label: string;
  ink: string;
  onPress?: () => void;
  hint?: string;
}) {
  const text = (
    <Text
      accessibilityRole={onPress ? undefined : "header"}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.75}
      maxFontSizeMultiplier={1.2}
      className="shrink font-semibold"
      style={{ fontSize: 20, color: ink }}
    >
      {label}
    </Text>
  );
  if (!onPress) {
    return text;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      hitSlop={8}
      onPress={() => onPress()}
      className="h-11 shrink justify-center"
    >
      {text}
    </Pressable>
  );
}
