import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Pressable, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { usePagerGesture } from "@/components/pages/PagerContext";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { PAGE, settleTo } from "@/theme/pages";

/** How far a row is pulled to show both of its buttons. */
const OPEN = 216;

interface Rows {
  /** The rows answer the finger: the sheet is up, or the card open. */
  enabled: boolean;
  /** The one row pulled open, or none. */
  open: SharedValue<string | null>;
}

const RowsContext = createContext<Rows | null>(null);

/** Rows that share one open at a time, and close with what holds them. */
export function RowsProvider({
  enabled,
  children,
}: {
  enabled: boolean;
  children: ReactNode;
}) {
  const open = useSharedValue<string | null>(null);
  useEffect(() => {
    if (!enabled) {
      open.set(null);
    }
  }, [enabled, open]);
  const value = useMemo(() => ({ enabled, open }), [enabled, open]);
  return <RowsContext.Provider value={value}>{children}</RowsContext.Provider>;
}

/**
 * A row that slides left under the finger to show « Modifier » and
 * « Supprimer ». Pressing it opens the same editor, which has both, so the
 * gesture is a shortcut and never the only way; a screen reader gets the
 * two as actions on the row.
 *
 * Going right on a closed row is left to the pager, which turns the page.
 */
export function SwipeRow({
  id,
  label,
  ground,
  onEdit,
  onRemove,
  onLongPress,
  children,
}: {
  id: string;
  /** What the press does, for a screen reader. */
  label: string;
  /** What the row slides over: the ground it sits on. */
  ground: string;
  onEdit: () => void;
  onRemove: () => void;
  onLongPress?: () => void;
  children: ReactNode;
}) {
  const t = useT();
  const rows = useContext(RowsContext);
  const pager = usePagerGesture();
  const reduce = useReducedMotion();
  const colors = PHONE_PALETTE;
  const x = useSharedValue(0);
  const from = useSharedValue(0);
  const [shown, setShown] = useState(false);
  // The buttons are built the first time the row is pulled: a month has a
  // row for every entry, and few of them ever are.
  const [pulled, setPulled] = useState(false);
  const open = rows?.open ?? null;
  const enabled = rows?.enabled ?? false;

  useAnimatedReaction(
    () => open?.get() ?? null,
    (now) => {
      if (now !== id && x.get() !== 0) {
        x.set(settleTo(0, reduce));
        scheduleOnRN(setShown, false);
      }
    },
    [id, open, reduce],
  );

  const pan = useMemo(() => {
    const gesture = Gesture.Pan()
      .enabled(enabled)
      .failOffsetY([-14, 14])
      .onStart(() => {
        from.set(x.get());
        open?.set(id);
        scheduleOnRN(setPulled, true);
      })
      .onUpdate((event) => {
        x.set(Math.min(0, Math.max(-OPEN - 14, from.get() + event.translationX)));
      })
      .onEnd((event) => {
        const isOpen =
          Math.abs(event.velocityX) > 300
            ? event.velocityX < 0
            : x.get() < -OPEN / 2;
        x.set(settleTo(isOpen ? -OPEN : 0, reduce));
        scheduleOnRN(setShown, isOpen);
      });
    if (shown) {
      gesture.activeOffsetX([-10, 10]);
    } else {
      gesture.activeOffsetX(-10).failOffsetX(10);
    }
    return pager ? gesture.blocksExternalGesture(pager) : gesture;
  }, [enabled, from, id, open, pager, reduce, shown, x]);

  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }],
  }));

  function act(run: () => void) {
    open?.set(null);
    run();
  }

  return (
    <View style={{ overflow: "hidden" }}>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        pointerEvents={shown ? "auto" : "none"}
        style={{
          position: "absolute",
          right: 12,
          top: 4,
          bottom: 4,
          flexDirection: "row",
          gap: 6,
        }}
      >
        {pulled ? (
          <>
            <RowButton
              label={t("mix.edit")}
              width={92}
              ground={colors.raised}
              ink={colors.sheet.ink}
              onPress={() => act(onEdit)}
            />
            <RowButton
              label={t("mix.remove")}
              width={100}
              ground={colors.danger.ground}
              ink={colors.danger.ink}
              onPress={() => act(onRemove)}
            />
          </>
        ) : null}
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ backgroundColor: ground }, slide]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityActions={[
              { name: "edit", label: t("mix.edit") },
              { name: "delete", label: t("mix.remove") },
            ]}
            onAccessibilityAction={(event) =>
              event.nativeEvent.actionName === "delete" ? onRemove() : onEdit()
            }
            // Pulled open, a press on the row closes it.
            onPress={() => (shown ? act(() => {}) : onEdit())}
            onLongPress={onLongPress}
            style={{ paddingHorizontal: PAGE.gutter }}
          >
            {children}
          </Pressable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

function RowButton({
  label,
  width,
  ground,
  ink,
  onPress,
}: {
  label: string;
  width: number;
  ground: string;
  ink: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        width,
        borderRadius: 18,
        backgroundColor: ground,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.1}
        className="font-semibold"
        style={{ fontSize: 15, color: ink }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
