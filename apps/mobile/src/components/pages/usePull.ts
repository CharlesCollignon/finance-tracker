import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { BackHandler, type FlatList, type ScrollView } from "react-native";
import { Gesture } from "react-native-gesture-handler";
import {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
  type AnimatedRef,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

import { hapticLight } from "@/lib/haptics";
import { usePages } from "@/providers/PagesProvider";
import { settleTo } from "@/theme/pages";

/** A flick this fast decides on its own, whatever the distance (pt/s). */
const FLICK = 350;

/**
 * Something pulled up by the finger and put away downwards: a page's sheet,
 * or a card of the pile.
 *
 * `progress` runs from 0, at rest, to 1, up. Up, the list inside scrolls;
 * dragged down from its top, the whole thing comes with the finger instead.
 * At rest the list does not scroll, so the same drag always lifts it first.
 *
 * Everything the gesture does, `raise` and `rest` do for a press. The
 * system's back puts it away, and so does turning the page or pressing its
 * name.
 */
export function usePull({
  progress,
  span,
  active,
}: {
  progress: SharedValue<number>;
  /** How far the finger travels from rest to up. */
  span: number;
  /** On the page in view: only then does the system's back answer. */
  active: boolean;
}) {
  const reduce = useReducedMotion();
  const [raised, setRaised] = useState(false);
  const list = useAnimatedRef<ScrollView>();
  // A list is scrolled the same way as the view it is made of.
  const listRef = list as unknown as AnimatedRef<FlatList>;
  const offset = useSharedValue(0);
  // Where the drag began, and the translation it began to count from.
  const from = useSharedValue(0);
  const base = useSharedValue(0);
  const holding = useSharedValue(false);

  const onScroll = useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
  });

  const raise = useCallback(() => {
    setRaised(true);
    progress.set(settleTo(1, reduce));
  }, [progress, reduce]);

  const rest = useCallback(() => setRaised(false), []);

  // Turning the page, or pressing its name, puts away what was up on it.
  const { asked, current } = usePages();
  const turn = `${asked}:${current}`;
  const [seen, setSeen] = useState(turn);
  if (seen !== turn) {
    setSeen(turn);
    setRaised(false);
  }

  // Whatever put it away — a press, the page turning, the system's back —
  // it settles down from here, its list back at the top.
  useEffect(() => {
    if (raised) {
      return;
    }
    progress.set(settleTo(0, reduce));
    scheduleOnUI(() => {
      "worklet";
      offset.set(0);
      scrollTo(list, 0, 0, false);
    });
  }, [raised, list, offset, progress, reduce]);

  const scroll = useMemo(() => Gesture.Native(), []);
  const pan = useMemo(() => {
    const settled = (up: boolean, changed: boolean) => {
      setRaised(up);
      if (changed) {
        void hapticLight();
      }
    };
    return Gesture.Pan()
      .activeOffsetY([-10, 10])
      .failOffsetX([-16, 16])
      .simultaneousWithExternalGesture(scroll)
      .onStart((event) => {
        from.set(progress.get() > 0.5 ? 1 : 0);
        base.set(event.translationY);
        holding.set(from.get() === 0);
      })
      .onUpdate((event) => {
        if (!holding.get()) {
          // Up: the list has the finger until it is back at its top and
          // the finger still goes down.
          if (offset.get() > 0.5 || event.translationY <= base.get()) {
            base.set(event.translationY);
            return;
          }
          holding.set(true);
        }
        if (from.get() === 1) {
          // The list stays at its top while the whole thing moves.
          scrollTo(list, 0, 0, false);
        }
        const moved = (base.get() - event.translationY) / span;
        progress.set(Math.min(1, Math.max(0, from.get() + moved)));
      })
      .onEnd((event) => {
        if (!holding.get()) {
          return;
        }
        const up =
          Math.abs(event.velocityY) > FLICK
            ? event.velocityY < 0
            : progress.get() > 0.5;
        progress.set(settleTo(up ? 1 : 0, reduce));
        if (!up) {
          offset.set(0);
          scrollTo(list, 0, 0, false);
        }
        scheduleOnRN(settled, up, up !== (from.get() === 1));
      });
  }, [base, from, holding, list, offset, progress, reduce, scroll, span]);

  useEffect(() => {
    if (!raised || !active) {
      return;
    }
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      rest();
      return true;
    });
    return () => back.remove();
  }, [raised, active, rest]);

  return { raised, raise, rest, pan, scroll, list, listRef, onScroll };
}
