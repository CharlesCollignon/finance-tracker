import { View } from "react-native";

import { Press } from "@/components/ui/Press";
import { useHeadSurface } from "@/components/ui/Screen";
import { Text } from "@/components/ui/Text";

export interface HeadSegment {
  key: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}

/**
 * A few ways to look at a screen, side by side across its head: one track,
 * all of them in view, the one read in the head's ink.
 */
export function HeadSegments({
  label,
  segments,
}: {
  /** Names the set for a screen reader. */
  label?: string;
  segments: readonly HeadSegment[];
}) {
  const surface = useHeadSurface();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={{
        flexDirection: "row",
        padding: 4,
        borderRadius: 26,
        backgroundColor: `${surface.ink}1f`,
      }}
    >
      {segments.map((segment) => (
        <Press
          key={segment.key}
          accessibilityRole="tab"
          accessibilityState={{ selected: segment.selected }}
          onPress={() => {
            if (!segment.selected) {
              segment.onPress();
            }
          }}
          style={{
            flexGrow: 1,
            flexShrink: 1,
            // What its word needs, and an equal share of what is left: in
            // equal parts, the longest word alone came out smaller.
            flexBasis: "auto",
            minHeight: 44,
            paddingHorizontal: 6,
            borderRadius: 22,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: segment.selected ? surface.ink : "transparent",
          }}
        >
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            maxFontSizeMultiplier={segments.length > 3 ? 1 : 1.15}
            className="font-semibold"
            style={{
              fontSize: 15,
              color: segment.selected ? surface.ground : surface.ink,
            }}
          >
            {segment.label}
          </Text>
        </Press>
      ))}
    </View>
  );
}
