import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Text } from "@/components/ui/Text";
import { hapticLight } from "@/lib/haptics";
import { PAGE } from "@/theme/pages";

/**
 * One line of a sheet or a card: a name, a few small words, an amount. No
 * rule between lines; the space between them is the separation.
 */
export function PageRow({
  surface,
  name,
  detail,
  amount,
  under,
  mark,
  tall = false,
  faint = false,
}: {
  surface: Surface;
  name: string;
  detail?: string | null;
  amount?: string;
  /** Under the amount: what a holding made. */
  under?: string | null;
  /** After the name: a split, a receipt, a state. */
  mark?: ReactNode;
  tall?: boolean;
  /** Not there yet: planned, or paused. */
  faint?: boolean;
}) {
  return (
    <View
      style={{
        minHeight: tall ? 70 : 60,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
      }}
    >
      <View className="min-w-0 flex-1" style={{ gap: 2 }}>
        <View className="flex-row items-center" style={{ gap: 6 }}>
          <Text
            numberOfLines={1}
            className="shrink font-medium"
            style={{ fontSize: 17, color: faint ? surface.soft : surface.ink }}
          >
            {name}
          </Text>
          {mark}
        </View>
        {detail ? (
          <Text
            numberOfLines={2}
            style={{ fontSize: 14, lineHeight: 18, color: surface.soft }}
          >
            {detail}
          </Text>
        ) : null}
      </View>
      {amount !== undefined ? (
        <View className="items-end" style={{ gap: 2 }}>
          <PrivateAmount
            numberOfLines={1}
            className="font-semibold"
            style={{ fontSize: 17, color: faint ? surface.soft : surface.ink }}
          >
            {amount}
          </PrivateAmount>
          {under ? (
            <PrivateAmount
              numberOfLines={1}
              style={{ fontSize: 14, color: surface.soft }}
            >
              {under}
            </PrivateAmount>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

/** A day, or a group: its name, and what it adds up to. */
export function PageHeading({
  surface,
  label,
  amount,
}: {
  surface: Surface;
  label: string;
  amount?: string | null;
}) {
  return (
    <View
      className="flex-row items-baseline justify-between"
      style={{ paddingHorizontal: PAGE.gutter, paddingTop: 22, gap: 12 }}
    >
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        className="shrink"
        style={{ fontSize: 15, color: surface.soft }}
      >
        {label}
      </Text>
      {amount ? (
        <PrivateAmount style={{ fontSize: 15, color: surface.soft }}>
          {amount}
        </PrivateAmount>
      ) : null}
    </View>
  );
}

/** The one thing a page wants done, as wide as the sheet. */
export function PageAction({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { action } = PHONE_PALETTE;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={({ pressed }) => ({
        minHeight: 64,
        marginHorizontal: PAGE.gutter,
        marginTop: 6,
        borderRadius: 32,
        paddingHorizontal: 24,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        backgroundColor: action.ground,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text
        className="shrink font-semibold"
        style={{ fontSize: 19, color: action.ink }}
      >
        {label}
      </Text>
      <Ionicons name="arrow-forward" size={24} color={action.ink} />
    </Pressable>
  );
}

/** The screens behind a page, one press away, as a row that scrolls. */
export function PageLinks({
  links,
  ground,
  ink,
}: {
  links: readonly { label: string; onPress: () => void }[];
  ground: string;
  ink: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        gap: 8,
        paddingHorizontal: PAGE.gutter,
        paddingVertical: 10,
      }}
    >
      {links.map((link) => (
        <Pressable
          key={link.label}
          accessibilityRole="button"
          onPress={() => {
            void hapticLight();
            link.onPress();
          }}
          style={({ pressed }) => ({
            minHeight: 48,
            borderRadius: 24,
            paddingHorizontal: 20,
            justifyContent: "center",
            backgroundColor: ground,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text className="font-medium" style={{ fontSize: 16, color: ink }}>
            {link.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/** A small round button beside a name: a way back, a few more lines. */
export function PagePill({
  label,
  surface,
  onPress,
}: {
  label: string;
  surface: Surface;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={({ pressed }) => ({
        minHeight: 36,
        borderRadius: 18,
        paddingHorizontal: 14,
        justifyContent: "center",
        backgroundColor: `${surface.ink}1f`,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className="font-medium"
        style={{ fontSize: 15, color: surface.ink }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** A line that opens something and has nothing to delete. */
export function PressRow({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void hapticLight();
        onPress();
      }}
      style={({ pressed }) => ({
        paddingHorizontal: PAGE.gutter,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      {children}
    </Pressable>
  );
}

/**
 * A share as a bar tall enough to write in: how much of a home is one's own,
 * how full a savings account is. The filled part is the ink itself, faint,
 * so the words read the same on either side of its edge.
 */
export function ShareBar({
  surface,
  share,
  name,
  detail,
  amount,
  label,
  onPress,
}: {
  surface: Surface;
  /** Between 0 and 1; null draws no fill. */
  share: number | null;
  name: string;
  detail: string;
  amount: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={() => {
        void hapticLight();
        onPress?.();
      }}
      style={({ pressed }) => ({
        minHeight: 104,
        marginHorizontal: PAGE.gutter,
        marginBottom: 10,
        borderRadius: 24,
        overflow: "hidden",
        justifyContent: "center",
        backgroundColor: `${surface.ink}14`,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      {share !== null ? (
        <View
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${Math.round(share * 1000) / 10}%`,
            backgroundColor: `${surface.ink}1a`,
          }}
        />
      ) : null}
      <View style={{ padding: 18, gap: 4 }}>
        <View
          className="flex-row items-baseline justify-between"
          style={{ gap: 12 }}
        >
          <Text
            numberOfLines={1}
            className="shrink font-semibold"
            style={{ fontSize: 18, color: surface.ink }}
          >
            {name}
          </Text>
          <PrivateAmount
            numberOfLines={1}
            className="font-semibold"
            // The name gives way first, never the figure.
            style={{ flexShrink: 0, fontSize: 18, color: surface.ink }}
          >
            {amount}
          </PrivateAmount>
        </View>
        <Text style={{ fontSize: 14, lineHeight: 19, color: surface.ink }}>
          {detail}
        </Text>
      </View>
    </Pressable>
  );
}
