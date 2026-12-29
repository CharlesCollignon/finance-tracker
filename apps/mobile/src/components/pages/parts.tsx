import Ionicons from "@expo/vector-icons/Ionicons";
import type { ComponentProps, ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { PAGE } from "@/theme/pages";
import { COLORS } from "@/theme/tokens";

/** What a name keeps beside its amount, at the text's normal size. */
const NAME_ROOM = 110;

/**
 * One line of a sheet or a card: a name, a few small words, an amount. No
 * rule between lines; the space between them is the separation.
 */
export function PageRow({
  surface,
  lead,
  name,
  detail,
  amount,
  value,
  under,
  mark,
  tall = false,
  faint = false,
  gain = false,
}: {
  surface: Surface;
  /** Before the name: whose it is, as a mark. */
  lead?: ReactNode;
  name: string;
  detail?: string | null;
  amount?: string;
  /** In the amount's place, what is not money: a rate, a date. Never blurred. */
  value?: string;
  /** Under the amount: what a holding made. */
  under?: string | null;
  /** After the name: a split, a receipt, a state. */
  mark?: ReactNode;
  tall?: boolean;
  /** Not there yet: planned, or paused. */
  faint?: boolean;
  /** Money that came in: the one amount with a colour, on the dark sheet. */
  gain?: boolean;
}) {
  const { fontScale } = useWindowDimensions();
  return (
    <View
      style={{
        minHeight: tall ? 70 : 60,
        paddingVertical: 8,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
      }}
    >
      {lead}
      <View
        className="min-w-0 flex-1 flex-row flex-wrap items-center"
        style={{ columnGap: lead ? 12 : 16, rowGap: 2 }}
      >
        <View
          className="min-w-0 shrink grow"
          // Under a long word's width, the amount goes below instead.
          style={{ gap: 2, flexBasis: NAME_ROOM * fontScale }}
        >
          <View className="flex-row items-center" style={{ gap: 6 }}>
            <Text
              numberOfLines={3}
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
            <Text style={{ fontSize: 14, lineHeight: 19, color: surface.soft }}>
              {detail}
            </Text>
          ) : null}
        </View>
        {amount !== undefined ? (
          <View className="ml-auto items-end" style={{ gap: 2 }}>
            <PrivateAmount
              numberOfLines={1}
              className="font-semibold"
              style={{
                fontSize: 17,
                color: faint
                  ? surface.soft
                  : gain
                    ? COLORS.success
                    : surface.ink,
              }}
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
        ) : value !== undefined ? (
          <Text
            className="ml-auto font-semibold tabular-nums"
            style={{
              // The name gives way first, but not to nothing.
              flexShrink: 0,
              maxWidth: "55%",
              textAlign: "right",
              fontSize: 17,
              lineHeight: 22,
              color: faint ? surface.soft : surface.ink,
            }}
          >
            {value}
          </Text>
        ) : null}
      </View>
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
            paddingHorizontal: across ? 14 : 2,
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
            // Side by side in fours, the words have no room to grow in.
            maxFontSizeMultiplier={across ? 1.15 : 1}
            className="font-medium"
            style={{
              flexShrink: 1,
              fontSize: across ? 16 : 13,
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
  spoken,
  surface,
  onward = false,
  onPress,
}: {
  label: string;
  /** The same in full, where a word alone would leave a listener guessing. */
  spoken?: string;
  surface: Surface;
  /** It leads to a screen of its own: an arrow says so. */
  onward?: boolean;
  onPress: () => void;
}) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={spoken ?? label}
      hitSlop={8}
      onPress={onPress}
      style={{
        minHeight: 40,
        borderRadius: 20,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: `${surface.ink}1f`,
      }}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        className="shrink font-medium"
        style={{ fontSize: 15, color: surface.ink }}
      >
        {label}
      </Text>
      {onward ? (
        <Ionicons name="arrow-forward" size={17} color={surface.ink} />
      ) : null}
    </Press>
  );
}

/** A line that opens something and has nothing to delete. */
export function PressRow({
  label,
  disabled = false,
  onPress,
  children,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Press
      feel="row"
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={{ paddingHorizontal: PAGE.gutter }}
    >
      <View style={{ opacity: disabled ? 0.45 : 1 }}>{children}</View>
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
  aim = null,
  name,
  details,
  amount,
  label,
  onPress,
}: {
  surface: Surface;
  /** Between 0 and 1; null draws no fill. */
  share: number | null;
  /** A share meant to be reached, as an upright line where it falls. */
  aim?: number | null;
  name: string;
  /** Each on a line of its own. */
  details: readonly string[];
  amount: string;
  label: string;
  onPress?: () => void;
}) {
  const { hidden } = usePrivacy();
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
      {/* Hidden, the length goes too: it is the amount drawn. */}
      {share !== null && !hidden ? (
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
      {aim !== null && !hidden ? (
        <View
          style={{
            position: "absolute",
            left: `${Math.round(aim * 1000) / 10}%`,
            top: 0,
            bottom: 0,
            width: 2,
            backgroundColor: `${surface.ink}80`,
          }}
        />
      ) : null}
      <View style={{ padding: 18, gap: 4 }}>
        <View
          className="flex-row items-baseline justify-between"
          style={{ gap: 12 }}
        >
          <Text
            className="shrink font-semibold"
            style={{ fontSize: 18, lineHeight: 24, color: surface.ink }}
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
