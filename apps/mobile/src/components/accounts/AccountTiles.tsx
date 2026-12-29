import Ionicons from "@expo/vector-icons/Ionicons";
import { useRef, useState } from "react";
import {
  useWindowDimensions,
  View,
  type AccessibilityActionEvent,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { cellAfterDrag, moveAccount } from "@finance/core/account-order";

import { LAYOUT } from "@/components/motion/fade";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Press } from "@/components/ui/Press";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { figureStyle, PAGE } from "@/theme/pages";
import { COLORS, ICON, RADIUS } from "@/theme/tokens";

/** How long a finger rests on a tile before it lifts; a tap is shorter. */
const HOLD_MS = 350;
const GAP = 8;
const COLUMNS = 2;
/** The name, the figure, and as much over as under. */
const HEIGHT = 84;
/** `bg-well` over the sheet, opaque: a lifted tile is drawn over others. */
const GROUND = "#272220";

interface AccountTile<T extends string> {
  value: T;
  label: string;
  /** What it holds, as written. */
  amount: string;
}

/**
 * The accounts, two to a line: each with its name and what it holds, the one
 * read lit, and a last tile that adds one.
 *
 * Hold a tile and it lifts, follows the finger, and drops where it is let go,
 * the others making room. A finger that moves before that scrolls the screen;
 * a tap chooses. A screen reader gets two actions on each, earlier and later,
 * for the same move.
 */
export function AccountTiles<T extends string>({
  tiles,
  value,
  onChange,
  onReorder,
  onAdd,
  label,
}: {
  tiles: readonly AccountTile<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** The accounts in their new order, once one has been dropped elsewhere. */
  onReorder: (order: T[]) => void;
  onAdd: () => void;
  /** What the tiles are, read before them by a screen reader. */
  label: string;
}) {
  const t = useT();
  const { width } = useWindowDimensions();
  const cell = Math.floor(
    (width - PAGE.gutter * 2 - GAP * (COLUMNS - 1)) / COLUMNS,
  );
  // Large text makes the tiles taller, all of them alike.
  const height = useRef(HEIGHT);
  // The order the reader has made here, while it holds the same accounts as
  // the screen's: one added or removed hands the order back to it.
  const [order, setOrder] = useState<T[] | null>(null);
  const values = tiles.map((tile) => tile.value);
  const shown =
    order &&
    order.length === values.length &&
    order.every((entry) => values.includes(entry))
      ? order
      : values;
  const byValue = new Map(tiles.map((tile) => [tile.value, tile]));
  const movable = shown.length > 1;

  function move(from: number, to: number) {
    if (to === from || to < 0 || to >= shown.length) {
      return;
    }
    const next = moveAccount(shown, from, to);
    setOrder(next);
    onReorder(next);
  }

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}
    >
      {shown.map((id, index) => (
        <Tile
          key={id}
          width={cell}
          label={byValue.get(id)?.label ?? id}
          amount={byValue.get(id)?.amount ?? ""}
          selected={id === value}
          movable={movable}
          onHeight={(measured) => {
            height.current = measured;
          }}
          onSelect={() => {
            if (id !== value) {
              onChange(id);
            }
          }}
          onDrop={(dx, dy) =>
            move(
              index,
              cellAfterDrag(
                index,
                { dx, dy },
                {
                  count: shown.length,
                  columns: COLUMNS,
                  cell: { width: cell, height: height.current },
                  gap: GAP,
                },
              ),
            )
          }
          onStep={(by) => move(index, index + by)}
        />
      ))}
      <Press
        accessibilityRole="button"
        accessibilityLabel={t("accounts.add")}
        onPress={onAdd}
        style={{
          width: cell,
          minHeight: HEIGHT,
          borderRadius: RADIUS.card,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: `${COLORS.foreground}0a`,
        }}
      >
        <Ionicons name="add" size={ICON.xl} color={COLORS.foreground} />
        <Text className="shrink font-medium">{t("mix.tileAddAccount")}</Text>
      </Press>
    </View>
  );
}

function Tile({
  width,
  label,
  amount,
  selected,
  movable,
  onHeight,
  onSelect,
  onDrop,
  onStep,
}: {
  width: number;
  label: string;
  amount: string;
  selected: boolean;
  movable: boolean;
  onHeight: (height: number) => void;
  onSelect: () => void;
  onDrop: (dx: number, dy: number) => void;
  onStep: (by: number) => void;
}) {
  const t = useT();
  const reduceMotion = useReducedMotion();
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const lift = useSharedValue(0);

  const tap = Gesture.Tap()
    .maxDuration(HOLD_MS)
    .onEnd((_event, success) => {
      if (success) {
        scheduleOnRN(onSelect);
      }
    });
  const drag = Gesture.Pan()
    .enabled(movable)
    .activateAfterLongPress(HOLD_MS)
    .onStart(() => {
      lift.set(withTiming(1, { duration: 120 }));
    })
    .onUpdate((event) => {
      dx.set(event.translationX);
      dy.set(event.translationY);
    })
    .onEnd((event, success) => {
      // A drag the system cancelled puts the tile back where it was.
      if (success) {
        scheduleOnRN(onDrop, event.translationX, event.translationY);
      }
    })
    .onFinalize(() => {
      dx.set(0);
      dy.set(0);
      lift.set(withTiming(0, { duration: 120 }));
    });

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx.get() },
      { translateY: dy.get() },
      { scale: 1 + 0.04 * lift.get() },
    ],
    zIndex: lift.get() > 0 ? 1 : 0,
  }));

  const ink = selected ? COLORS.background : COLORS.foreground;
  return (
    <GestureDetector gesture={Gesture.Exclusive(drag, tap)}>
      <Animated.View
        layout={reduceMotion ? undefined : LAYOUT}
        onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
        accessible
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        accessibilityHint={movable ? t("accounts.reorderHintPhone") : undefined}
        // A gesture is not a press, so the double tap that chooses a tile
        // under a screen reader has to be asked for by name.
        accessibilityActions={[
          { name: "activate" },
          ...(movable
            ? [
                { name: "earlier", label: t("accounts.moveEarlier") },
                { name: "later", label: t("accounts.moveLater") },
              ]
            : []),
        ]}
        onAccessibilityAction={(event: AccessibilityActionEvent) => {
          const { actionName } = event.nativeEvent;
          if (actionName === "activate") {
            onSelect();
          } else {
            onStep(actionName === "earlier" ? -1 : 1);
          }
        }}
        style={[
          {
            width,
            minHeight: HEIGHT,
            borderRadius: RADIUS.card,
            paddingHorizontal: 16,
            paddingVertical: 12,
            justifyContent: "center",
            gap: 4,
            backgroundColor: selected ? COLORS.foreground : GROUND,
          },
          style,
        ]}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          className="font-medium"
          style={{ fontSize: 15, color: ink }}
        >
          {label}
        </Text>
        <PrivateAmount
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.6}
          style={[figureStyle(26), { color: ink }]}
        >
          {amount}
        </PrivateAmount>
      </Animated.View>
    </GestureDetector>
  );
}
