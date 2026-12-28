import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";

import { Text } from "@/components/ui/Text";
import { PAGE } from "@/theme/pages";

/**
 * One part of a sheet: its name, a line under it, what can be done to all of
 * it at the end, then what it holds, straight on the sheet. No card round
 * it: the room before the next one is what sets it apart.
 */
export function Section({
  title,
  detail,
  action,
  gap = 14,
  children,
}: {
  title?: string;
  detail?: ReactNode;
  action?: ReactNode;
  /** Between the name and what follows, and between its parts. */
  gap?: number;
  children?: ReactNode;
}) {
  return (
    <View style={{ gap }}>
      {title || action || detail ? (
        <View style={{ gap: 3 }}>
          {title || action ? (
            // Large text, or a long name: what can be done goes under it
            // rather than cutting it in two.
            <View
              style={{
                minHeight: action ? 44 : undefined,
                flexDirection: "row",
                flexWrap: "wrap",
                alignItems: "center",
                columnGap: 16,
                rowGap: 8,
              }}
            >
              <Text
                accessibilityRole="header"
                className="font-semibold"
                style={{
                  flexGrow: 1,
                  flexShrink: 1,
                  fontSize: 20,
                  lineHeight: 26,
                }}
              >
                {title}
              </Text>
              {action}
            </View>
          ) : null}
          {typeof detail === "string" ? (
            <Text variant="muted">{detail}</Text>
          ) : (
            detail
          )}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const BLEED: ViewStyle = { marginHorizontal: -PAGE.gutter };

/** Out to the sheet's edges: rows that bring their own margin, and slide. */
export function Bleed({
  style,
  children,
}: {
  style?: ViewStyle;
  children: ReactNode;
}) {
  return <View style={[BLEED, style]}>{children}</View>;
}
