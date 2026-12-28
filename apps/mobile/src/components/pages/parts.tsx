import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { View } from "react-native";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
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
            numberOfLines={2}
            className="shrink font-medium"
            style={{
              fontSize: 17,
              lineHeight: 22,
              color: faint ? surface.soft : surface.ink,
            }}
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
    <Press
      accessibilityRole="button"
      onPress={onPress}
      style={{
        minHeight: 64,
        marginHorizontal: PAGE.gutter,
        borderRadius: 32,
        paddingLeft: 24,
        paddingRight: 20,
        paddingVertical: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        backgroundColor: action.ground,
      }}
    >
      <Text
        className="shrink font-semibold"
        style={{ fontSize: 19, color: action.ink }}
      >
        {label}
      </Text>
      <Ionicons name="arrow-forward" size={24} color={action.ink} />
    </Press>
  );
}

export interface PageTile {
  icon: ComponentProps<typeof Ionicons>["name"];
  /** One word, or two short ones: four of them share the width. */
  label: string;
  /** The same in full, where a word alone would leave a listener guessing. */
  spoken?: string;
  onPress: () => void;
}

/**
 * The screens behind a page, as tiles that share its width: a drawing, a
 * word, a ground of their own.
 *
 * They were a row of words that scrolled sideways until December 2026. A
 * finger along it turned the page instead, and nothing said they could be
 * pressed. Everything is in view now, so there is nothing to scroll.
 */
export function PageTiles({
  tiles,
  ground,
  ink,
}: {
  tiles: readonly PageTile[];
  ground: string;
  ink: string;
}) {
  // Three or four stand side by side, the drawing over the word; one or two
  // are wide enough to be read along.
  const across = tiles.length < 3;
  return (
    <View
      style={{ flexDirection: "row", gap: 8, paddingHorizontal: PAGE.gutter }}
    >
      {tiles.map((tile) => (
        <Press
          key={tile.label}
          accessibilityRole="button"
          accessibilityLabel={tile.spoken ?? tile.label}
          onPress={tile.onPress}
          style={{
            flex: 1,
            minHeight: across ? 60 : 82,
            borderRadius: 24,
            paddingHorizontal: across ? 14 : 4,
            flexDirection: across ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            gap: across ? 10 : 7,
            backgroundColor: ground,
          }}
        >
          <Ionicons name={tile.icon} size={24} color={ink} />
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            maxFontSizeMultiplier={1.15}
            className="font-medium"
            style={{
              flexShrink: 1,
              fontSize: across ? 16 : 13.5,
              textAlign: "center",
              color: ink,
            }}
          >
            {tile.label}
          </Text>
        </Press>
      ))}
    </View>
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
    <Press
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={{
        minHeight: 40,
        borderRadius: 20,
        paddingHorizontal: 16,
        justifyContent: "center",
        backgroundColor: `${surface.ink}1f`,
      }}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className="font-medium"
        style={{ fontSize: 15, color: surface.ink }}
      >
        {label}
      </Text>
    </Press>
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
    <Press
      feel="row"
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={{ paddingHorizontal: PAGE.gutter }}
    >
      {children}
    </Press>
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
  details,
  amount,
  label,
  onPress,
}: {
  surface: Surface;
  /** Between 0 and 1; null draws no fill. */
  share: number | null;
  name: string;
  /** Each on a line of its own. */
  details: readonly string[];
  amount: string;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Press
      accessibilityRole={onPress ? "button" : "text"}
      accessibilityLabel={label}
      disabled={!onPress}
      onPress={onPress}
      style={{
        minHeight: 104,
        marginHorizontal: PAGE.gutter,
        marginBottom: 10,
        borderRadius: 24,
        overflow: "hidden",
        justifyContent: "center",
        backgroundColor: `${surface.ink}14`,
      }}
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
        {details.map((detail) => (
          <Text
            key={detail}
            style={{ fontSize: 14, lineHeight: 19, color: surface.ink }}
          >
            {detail}
          </Text>
        ))}
      </View>
    </Press>
  );
}
