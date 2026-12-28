import { View } from "react-native";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";

import { Text } from "@/components/ui/Text";
import { useMomentSeen } from "@/lib/moments";

/**
 * A property's moment — half a loan repaid, its last payment, half the home
 * the user's — popping in the first time this phone sees it.
 */
export function MomentPill({
  seenKey,
  label,
  surface = PHONE_PALETTE.action,
}: {
  seenKey: string;
  label: string;
  /** Its ground and its ink: the action's, or a head's turned round. */
  surface?: Pick<Surface, "ground" | "ink">;
}) {
  const reduce = useReducedMotion();
  const seen = useMomentSeen(seenKey);
  if (seen === null) {
    return null;
  }
  return (
    // The animated view only arrives; the pill inside it is a plain view, so
    // its ground is drawn like any other fill.
    <Animated.View
      style={{ alignSelf: "flex-start" }}
      entering={
        seen || reduce
          ? undefined
          : ZoomIn.springify().damping(11).stiffness(160)
      }
    >
      <View
        style={{
          borderRadius: 999,
          paddingHorizontal: 14,
          paddingVertical: 7,
          backgroundColor: surface.ground,
        }}
      >
        <Text
          className="font-semibold"
          style={{ fontSize: 14, lineHeight: 19, color: surface.ink }}
        >
          {label}
        </Text>
      </View>
    </Animated.View>
  );
}
