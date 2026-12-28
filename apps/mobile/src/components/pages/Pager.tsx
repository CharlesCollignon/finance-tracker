import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import { BackHandler, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { PagerGesture, type PageFrame } from "@/components/pages/PagerContext";
import { PageOrb } from "@/components/pages/PageOrb";
import { hapticSelection } from "@/lib/haptics";
import { PAGES, usePages } from "@/providers/PagesProvider";
import { DOCK_HEIGHT } from "@/theme/chrome";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { readsDark, settleTo } from "@/theme/pages";

export interface PageProps extends PageFrame {
  /** The page in view. */
  active: boolean;
  /**
   * The colour under the status bar, when a card has come up over the
   * page's own. Null puts the page's back.
   */
  onCover: (ground: string | null) => void;
}

/** How long after a page comes into view those beside it are built, in ms. */
const NEIGHBOURS_MS = 900;
/** How far a flick carries: its speed counts for this long, in seconds. */
const CARRY = 0.6;
/** What is left of the drag past the first and the last page. */
const RUBBER = 0.25;

/**
 * The three pages side by side, turned by the finger from anywhere on them.
 * A curve or a row that wants a sideways finger blocks the drag
 * (`PagerGesture`).
 */
export function Pager({ pages }: { pages: readonly ComponentType<PageProps>[] }) {
  const { width, height: screen } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const focused = useIsFocused();
  const { position, current, goTo, landed } = usePages();
  const from = useSharedValue(0);
  const last = PAGES.length - 1;

  // The page in view first, and those beside it once it has drawn: opening
  // the app on Mois does not wait on three pages' reads, nor on Demain's
  // replay of the market history. Once built, a page stays.
  const [built, setBuilt] = useState<ReadonlySet<number>>(
    () => new Set([current]),
  );
  if (!built.has(current)) {
    setBuilt(new Set([...built, current]));
  }
  useEffect(() => {
    const timer = setTimeout(
      // Mois in any case: Patrimoine counts the balance it reads.
      () => setBuilt((now) => new Set([...now, 0, current - 1, current + 1])),
      NEIGHBOURS_MS,
    );
    return () => clearTimeout(timer);
  }, [current]);

  const [covers, setCovers] = useState<Record<number, string | null>>({});
  const colors = PHONE_PALETTE;
  const grounds = [
    colors.month.ground,
    colors.wealth.ground,
    colors.ahead.ground,
  ];
  const under = covers[current] ?? grounds[current] ?? colors.sheet.ground;

  // The system's back returns to Mois before it leaves the app. What is
  // raised on a page answers first (`usePull` registers after this).
  useEffect(() => {
    if (!focused || current === 0) {
      return;
    }
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      goTo(0);
      return true;
    });
    return () => back.remove();
  }, [focused, current, goTo]);

  const turn = useMemo(() => {
    const land = (index: number, changed: boolean) => {
      if (changed) {
        void hapticSelection();
      }
      landed(index);
    };
    return Gesture.Pan()
      .activeOffsetX([-14, 14])
      .failOffsetY([-14, 14])
      .onStart(() => {
        from.set(position.get());
      })
      .onUpdate((event) => {
        const to = from.get() - event.translationX / width;
        position.set(
          to < 0 ? to * RUBBER : to > last ? last + (to - last) * RUBBER : to,
        );
      })
      .onEnd((event) => {
        const start = Math.round(from.get());
        const aim = Math.round(
          position.get() - (event.velocityX * CARRY) / width,
        );
        // One page at a time, however hard the flick.
        const next = Math.min(
          last,
          Math.max(0, Math.min(start + 1, Math.max(start - 1, aim))),
        );
        position.set(settleTo(next, reduce));
        scheduleOnRN(land, next, next !== start);
      });
  }, [from, landed, last, position, reduce, width]);

  const row = useAnimatedStyle(() => ({
    transform: [{ translateX: -position.get() * width }],
  }));

  const height = screen - DOCK_HEIGHT - insets.bottom;
  const onCover = useCallback(
    (index: number, ground: string | null) =>
      setCovers((now) =>
        (now[index] ?? null) === ground ? now : { ...now, [index]: ground },
      ),
    [],
  );

  return (
    <PagerGesture.Provider value={turn}>
      {focused ? <StatusBar style={readsDark(under) ? "dark" : "light"} /> : null}
      <GestureDetector gesture={turn}>
        <View
          collapsable={false}
          style={{
            flex: 1,
            overflow: "hidden",
            backgroundColor: colors.sheet.ground,
          }}
        >
          <Animated.View
            style={[
              { flexDirection: "row", width: width * PAGES.length, height },
              row,
            ]}
          >
            {pages.map((Page, index) => (
              <View
                key={PAGES[index]}
                importantForAccessibility={
                  index === current ? "auto" : "no-hide-descendants"
                }
                accessibilityElementsHidden={index !== current}
                style={{
                  width,
                  height,
                  overflow: "hidden",
                  backgroundColor: grounds[index],
                }}
              >
                {built.has(index) ? (
                  <PageSlot
                    Page={Page}
                    index={index}
                    active={focused && index === current}
                    width={width}
                    height={height}
                    top={insets.top}
                    onCover={onCover}
                  />
                ) : null}
              </View>
            ))}
          </Animated.View>
        </View>
      </GestureDetector>
    </PagerGesture.Provider>
  );
}

/** A page and its orb, which a card coming up over the page covers. */
function PageSlot({
  Page,
  index,
  onCover,
  ...frame
}: Omit<PageProps, "onCover"> & {
  Page: ComponentType<PageProps>;
  index: number;
  onCover: (index: number, ground: string | null) => void;
}) {
  const cover = useCallback(
    (ground: string | null) => onCover(index, ground),
    [index, onCover],
  );
  return (
    <>
      <PageOrb top={frame.top} />
      <Page {...frame} onCover={cover} />
    </>
  );
}
