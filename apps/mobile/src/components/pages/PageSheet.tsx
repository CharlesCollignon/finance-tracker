import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector, type PanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";

import { RowsProvider } from "@/components/pages/SwipeRow";
import { hapticLight } from "@/lib/haptics";
import { useT } from "@/providers/LocaleProvider";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PAGE } from "@/theme/pages";

/** The strip at the sheet's top that says it can be pulled. */
export const HANDLE_HEIGHT = 34;

/**
 * The sheet over Mois and Demain: half a page of it shows at rest, and the
 * finger pulls the rest up. Its list is the caller's, wired to the same
 * `usePull` (`ref`, `onScroll`, `scrollEnabled`, a detector of `scroll`), so
 * a long month stays virtualised and the two gestures know each other.
 */
export function PageSheet({
  pan,
  raised,
  onRaise,
  onRest,
  progress,
  restY,
  raisedY,
  height,
  children,
}: {
  pan: PanGesture;
  raised: boolean;
  onRaise: () => void;
  onRest: () => void;
  progress: SharedValue<number>;
  /** Where its top edge sits, at rest and raised, from the page's top. */
  restY: number;
  raisedY: number;
  /** The page's own height. */
  height: number;
  children: ReactNode;
}) {
  const t = useT();
  const colors = PHONE_PALETTE;
  const slide = useAnimatedStyle(() => ({
    transform: [
      { translateY: restY - (restY - raisedY) * progress.get() },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: height - raisedY,
            borderTopLeftRadius: PAGE.radius,
            borderTopRightRadius: PAGE.radius,
            overflow: "hidden",
            backgroundColor: colors.sheet.ground,
          },
          slide,
        ]}
      >
        <Handle
          ink={colors.sheet.soft}
          raised={raised}
          label={raised ? t("mix.lower") : t("mix.raise")}
          onPress={raised ? onRest : onRaise}
        />
        <RowsProvider enabled={raised}>
          <View style={{ flex: 1 }}>{children}</View>
        </RowsProvider>
      </Animated.View>
    </GestureDetector>
  );
}

/** The short bar to pull by, and the press that does the same. */
export function Handle({
  ink,
  raised,
  label,
  onPress,
}: {
  ink: string;
  raised: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: raised }}
      hitSlop={{ top: 8, bottom: 6 }}
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={{ height: HANDLE_HEIGHT, alignItems: "center", paddingTop: 12 }}
    >
      <View
        style={{
          width: 44,
          height: 5,
          borderRadius: 3,
          opacity: 0.5,
          backgroundColor: ink,
        }}
      />
    </Pressable>
  );
}
