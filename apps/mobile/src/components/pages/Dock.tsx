import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { DURATION } from "@finance/core/motion";

import { Text } from "@/components/ui/Text";
import { hapticMedium, hapticSelection } from "@/lib/haptics";
import { useT } from "@/providers/LocaleProvider";
import { PAGES, usePages } from "@/providers/PagesProvider";
import { useQuickAdd } from "@/providers/QuickAddProvider";
import { DOCK_HEIGHT } from "@/theme/chrome";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PAGE } from "@/theme/pages";

/** How faint a page's name is when another is in view: still AA as text. */
const FAINT = 0.62;
/** Under this width the names close up, so the last keeps off the « + ». */
const NARROW = 380;

/**
 * The dock: the three pages by name, and the « + ». It replaces a bar of six
 * icons and a floating button (December 2026).
 *
 * The names follow the finger: as a page slides in, its name comes up to
 * full and the one left goes faint. Pressing the page already in view puts
 * away whatever is open on it. The « + » is pressed, or pulled up.
 */
export function Dock({ waiting }: { waiting: readonly boolean[] }) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { position, current, goTo } = usePages();
  const colors = PHONE_PALETTE;
  const narrow = useWindowDimensions().width < NARROW;

  return (
    <View
      style={[
        styles.dock,
        {
          height: DOCK_HEIGHT + insets.bottom,
          paddingBottom: insets.bottom,
          backgroundColor: colors.sheet.ground,
        },
      ]}
    >
      <View
        accessibilityRole="tablist"
        style={{ flexDirection: "row", gap: narrow ? 16 : 20 }}
      >
        {PAGES.map((page, index) => (
          <PageName
            key={page}
            index={index}
            label={t(`mix.${page}`)}
            ink={colors.sheet.ink}
            size={narrow ? 17 : 18}
            mark={waiting[index] ? colors.action.ground : null}
            selected={index === current}
            position={position}
            onPress={() => {
              if (index !== current) {
                void hapticSelection();
              }
              goTo(index);
            }}
          />
        ))}
      </View>
      <AddButton />
    </View>
  );
}

function PageName({
  index,
  label,
  ink,
  size,
  mark,
  selected,
  position,
  onPress,
}: {
  index: number;
  label: string;
  ink: string;
  size: number;
  /** Something waits on that page: a dot of this colour. */
  mark: string | null;
  selected: boolean;
  position: SharedValue<number>;
  onPress: () => void;
}) {
  const t = useT();
  const follow = useAnimatedStyle(() => ({
    opacity:
      FAINT + (1 - FAINT) * Math.max(0, 1 - Math.abs(position.get() - index)),
  }));
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={mark ? `${label}, ${t("mix.waits")}` : label}
      onPress={onPress}
      hitSlop={{ left: 8, right: 8 }}
      style={styles.name}
    >
      <Animated.View style={follow}>
        <Text
          numberOfLines={1}
          // Three names and the « + » fill the width of a small phone.
          maxFontSizeMultiplier={1.1}
          className="font-semibold"
          style={{ fontSize: size, color: ink }}
        >
          {label}
        </Text>
      </Animated.View>
      {mark ? (
        <View style={[styles.mark, { backgroundColor: mark }]} />
      ) : null}
    </Pressable>
  );
}

function AddButton() {
  const t = useT();
  const quickAdd = useQuickAdd();
  const colors = PHONE_PALETTE;
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.get() }, { scale: scale.get() }],
  }));

  const open = quickAdd?.open;
  // Pulled up, it gives a little and opens the sheet it is pulling.
  const pull = useMemo(() => {
    const show = () => {
      void hapticMedium();
      open?.();
    };
    return Gesture.Pan()
      .activeOffsetY(-10)
      .failOffsetY(10)
      .failOffsetX([-24, 24])
      .onUpdate((event) => {
        lift.set(Math.max(-28, Math.min(0, event.translationY * 0.4)));
      })
      .onEnd((event) => {
        if (event.translationY < -36 || event.velocityY < -500) {
          scheduleOnRN(show);
        }
      })
      .onFinalize(() => {
        lift.set(withTiming(0, { duration: DURATION.enter }));
        scale.set(withTiming(1, { duration: DURATION.press }));
      });
  }, [lift, open, scale]);

  if (!quickAdd) {
    return null;
  }
  return (
    <GestureDetector gesture={pull}>
      <Animated.View style={style}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("add.open")}
          onPressIn={() => {
            scale.set(withTiming(0.92, { duration: DURATION.press }));
          }}
          onPressOut={() => {
            scale.set(withTiming(1, { duration: DURATION.press }));
          }}
          onPress={() => {
            void hapticMedium();
            quickAdd.open();
          }}
          style={[styles.add, { backgroundColor: colors.action.ground }]}
        >
          <Ionicons name="add" size={32} color={colors.action.ink} />
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: PAGE.gutter,
    paddingRight: 20,
  },
  name: { height: 64, justifyContent: "center" },
  mark: {
    position: "absolute",
    top: 16,
    right: -8,
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  add: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
