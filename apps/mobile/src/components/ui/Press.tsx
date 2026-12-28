import {
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { DURATION } from "@finance/core/motion";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** What a press does to each: how faint, and how much smaller. */
const FEEL = {
  /** A button, a tile, a card: it gives under the finger. */
  button: { fade: 0.14, shrink: 0.03 },
  /** A row as wide as the screen: shrinking would read as the list moving. */
  row: { fade: 0.45, shrink: 0 },
} as const;

export interface PressProps extends Omit<PressableProps, "style"> {
  feel?: keyof typeof FEEL;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

/**
 * Anything pressed that answers the finger, and the only way to write one.
 *
 * Never `style={({ pressed }) => …}`: NativeWind spreads a style as an
 * object, and a function spread is empty, so on the phone the whole style
 * went — grounds, rows, margins — while a browser drew it all. The lint
 * refuses it (`eslint.config.js`).
 */
export function Press({
  feel = "button",
  style,
  disabled,
  onPressIn,
  onPressOut,
  ...props
}: PressProps) {
  const held = useSharedValue(0);
  const { fade, shrink } = FEEL[feel];
  const answer = useAnimatedStyle(() => ({
    opacity: 1 - fade * held.get(),
    transform: [{ scale: 1 - shrink * held.get() }],
  }));
  return (
    <AnimatedPressable
      disabled={disabled}
      style={[style, answer]}
      onPressIn={(event) => {
        held.set(withTiming(1, { duration: DURATION.press / 2 }));
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        held.set(withTiming(0, { duration: DURATION.press }));
        onPressOut?.(event);
      }}
      {...props}
    />
  );
}
