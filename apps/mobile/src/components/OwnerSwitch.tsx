import Ionicons from "@expo/vector-icons/Ionicons";
import type { Surface } from "@finance/core/phone-palettes";
import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { ICON } from "@/theme/tokens";

/**
 * Whose money the screen shows, for someone who shares a space: their own,
 * or what they hold together. The web's twin is
 * `components/layout/OwnerSwitch.tsx`.
 *
 * In words under a screen's figure. On one of the three pages it stands on
 * the line of the page's name, where only the two marks fit beside a month
 * in full.
 */
export function OwnerSwitch({
  surface,
  marks = false,
}: {
  /** The ground it stands on, and the ink written there. */
  surface: Surface;
  marks?: boolean;
}) {
  const t = useT();
  const { space, joint, setJoint } = useOwner();
  if (!space) {
    return null;
  }
  const options = [
    { joint: false, label: t("space.mine"), icon: "person" },
    { joint: true, label: space.name, icon: "people" },
  ] as const;

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("space.switchLabel")}
      style={{
        flexDirection: "row",
        // With the orb, at the end of the line the page's name begins.
        marginLeft: marks ? "auto" : 0,
        maxWidth: "100%",
        padding: 3,
        borderRadius: 22,
        backgroundColor: `${surface.ink}1f`,
      }}
    >
      {options.map((option) => {
        const selected = option.joint === joint;
        const color = selected ? surface.ground : surface.ink;
        return (
          <Press
            key={option.icon}
            hitSlop={{ top: 6, bottom: 6 }}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            onPress={() => {
              if (!selected) {
                setJoint(option.joint);
              }
            }}
            style={{
              flexShrink: option.joint ? 1 : 0,
              minHeight: marks ? 34 : 38,
              minWidth: 44,
              paddingHorizontal: marks ? 0 : 16,
              borderRadius: 19,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: selected ? surface.ink : "transparent",
            }}
          >
            {marks ? (
              <Ionicons name={option.icon} size={ICON.md} color={color} />
            ) : (
              <Text className="text-sm font-semibold" style={{ color }}>
                {option.label}
              </Text>
            )}
          </Press>
        );
      })}
    </View>
  );
}
