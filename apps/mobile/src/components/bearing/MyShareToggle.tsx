import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withSpring,
} from "react-native-reanimated";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { useThemeColors } from "@/theme/useThemeColors";

/** The knob's spring: a flick, settled. */
const KNOB_SPRING = { damping: 18, stiffness: 420 };
const TRACK = { width: 44, height: 26 };
const KNOB = 20;
const EDGE = (TRACK.height - KNOB) / 2;

/**
 * « Avec ma part du commun » (6b), beside the name of what it changes: the
 * knob flicks across and the month counts the person's part of their shared
 * space, or stops. The web's twin is `MyShareToggle.tsx` beside the Bearing.
 */
export function MyShareToggle() {
  const t = useT();
  const colors = useThemeColors();
  const { myShare, setMyShare } = useOwner();
  const x = useDerivedValue(() =>
    withSpring(myShare ? TRACK.width - KNOB - EDGE * 2 : 0, KNOB_SPRING),
  );
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }],
  }));

  return (
    <Press
      feel="row"
      accessibilityRole="switch"
      accessibilityLabel={t("space.myShare")}
      accessibilityState={{ checked: myShare }}
      onPress={() => setMyShare(!myShare)}
      className="min-h-11 max-w-[60%] flex-row items-center gap-2.5"
    >
      <Text variant="muted" className="shrink text-right">
        {t("space.myShare")}
      </Text>
      <View
        style={{
          ...TRACK,
          justifyContent: "center",
          paddingHorizontal: EDGE,
          borderRadius: TRACK.height / 2,
          backgroundColor: myShare ? colors.primary : colors.secondary,
        }}
      >
        <Animated.View
          style={[
            {
              width: KNOB,
              height: KNOB,
              borderRadius: KNOB / 2,
              backgroundColor: myShare
                ? colors.primaryForeground
                : colors.foreground,
            },
            knob,
          ]}
        />
      </View>
    </Press>
  );
}
