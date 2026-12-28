import { useEffect, useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import type { Surface } from "@finance/core/phone-palettes";

import { PrivateAmount } from "@/components/PrivateAmount";
import { Handle } from "@/components/pages/PageSheet";
import { RowsProvider } from "@/components/pages/SwipeRow";
import { usePull } from "@/components/pages/usePull";
import { Text } from "@/components/ui/Text";
import { hapticLight } from "@/lib/haptics";
import { useT } from "@/providers/LocaleProvider";
import {
  condensedAmount,
  figureSize,
  figureStyle,
  PAGE,
} from "@/theme/pages";

/** The size a card's figure is read at when the card is put away. */
const SMALL = 38;
/** Where the name and the figure stand in an open card, from its top. */
const OPEN_NAME_Y = 34;
const OPEN_FIGURE_Y = 74;
const FIGURE_BOX = 96;
const BODY_TOP = OPEN_FIGURE_Y + FIGURE_BOX + 8;

/**
 * One card of Patrimoine's pile. Put away it is a strip, its name and its
 * figure; pulled up it takes the page, the figure growing into the page's
 * own size, and what it holds fades in under it. The cards in front of it
 * slide down out of the way, and come back with it.
 */
export function PileCard({
  surface,
  name,
  amount,
  progress,
  behind,
  restY,
  openY,
  width,
  height,
  active,
  covered,
  onRaised,
  children,
}: {
  surface: Surface;
  name: string;
  /** Written out; null when there is no figure yet. */
  amount: string | null;
  progress: SharedValue<number>;
  /** The cards behind this one: when one of them opens, this one leaves. */
  behind: readonly SharedValue<number>[];
  restY: number;
  openY: number;
  width: number;
  /** The page's own height. */
  height: number;
  active: boolean;
  /** Another card is open. */
  covered: boolean;
  onRaised: (raised: boolean) => void;
  children: ReactNode;
}) {
  const t = useT();
  const { raised, raise, rest, pan, scroll, list, onScroll } = usePull({
    progress,
    span: restY - openY,
    active,
  });
  const room = width - PAGE.gutter * 2;
  const text = amount === null ? "" : condensedAmount(amount);
  const size = figureSize(text, room);
  const small = SMALL / size;
  const measured = useSharedValue(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    onRaised(raised);
  }, [raised, onRaised]);

  const place = useAnimatedStyle(() => {
    const own = restY - (restY - openY) * progress.get();
    const away = behind.reduce(
      (sum, other) => sum + other.get() * (height - restY + 40),
      0,
    );
    return { transform: [{ translateY: own + away }] };
  });
  const nameStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          (PAGE.strip - PAGE.titleHeight) / 2 +
          (OPEN_NAME_Y - (PAGE.strip - PAGE.titleHeight) / 2) * progress.get(),
      },
    ],
  }));
  const figure = useAnimatedStyle(() => {
    const open = progress.get();
    const scale = small + (1 - small) * open;
    const right = Math.max(0, room - measured.get() * small);
    const shut = (PAGE.strip - FIGURE_BOX * small) / 2;
    return {
      transform: [
        { translateX: right * (1 - open) },
        { translateY: shut + (OPEN_FIGURE_Y - shut) * open },
        { scale },
      ],
    };
  });
  const handle = useAnimatedStyle(() => ({ opacity: progress.get() }));
  const body = useAnimatedStyle(() => ({
    opacity: Math.max(0, (progress.get() - 0.35) / 0.65),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        importantForAccessibility={covered ? "no-hide-descendants" : "auto"}
        accessibilityElementsHidden={covered}
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: height - openY,
            borderTopLeftRadius: PAGE.radius,
            borderTopRightRadius: PAGE.radius,
            overflow: "hidden",
            backgroundColor: surface.ground,
          },
          place,
        ]}
      >
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", left: PAGE.gutter, top: 0 }, nameStyle]}
        >
          <View
            style={{ height: PAGE.titleHeight, justifyContent: "center" }}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              className="font-semibold"
              style={{ fontSize: 19, color: surface.ink }}
            >
              {name}
            </Text>
          </View>
        </Animated.View>
        {amount === null ? null : (
          <Animated.View
            pointerEvents="none"
            onLayout={(event) => {
              measured.set(event.nativeEvent.layout.width);
              setReady(true);
            }}
            style={[
              {
                position: "absolute",
                left: PAGE.gutter,
                top: 0,
                height: FIGURE_BOX,
                justifyContent: "center",
                transformOrigin: "left top",
              },
              figure,
              // Where it stands depends on its own width.
              ready ? null : { opacity: 0 },
            ]}
          >
            <PrivateAmount
              numberOfLines={1}
              maxFontSizeMultiplier={1}
              style={[figureStyle(size), { color: surface.ink }]}
            >
              {text}
            </PrivateAmount>
          </Animated.View>
        )}

        <Animated.View
          pointerEvents={raised ? "box-none" : "none"}
          importantForAccessibility={raised ? "auto" : "no-hide-descendants"}
          accessibilityElementsHidden={!raised}
          style={[{ flex: 1, paddingTop: BODY_TOP }, body]}
        >
          <RowsProvider enabled={raised}>
            <GestureDetector gesture={scroll}>
              <Animated.ScrollView
                ref={list}
                onScroll={onScroll}
                scrollEventThrottle={16}
                scrollEnabled={raised}
                overScrollMode="never"
                bounces={false}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 32 }}
              >
                {children}
              </Animated.ScrollView>
            </GestureDetector>
          </RowsProvider>
        </Animated.View>

        {raised ? (
          <Animated.View
            style={[{ position: "absolute", left: 0, right: 0, top: 0 }, handle]}
          >
            <Handle
              ink={surface.ink}
              raised
              label={`${t("mix.lower")}, ${name}`}
              onPress={rest}
            />
          </Animated.View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityState={{ expanded: false }}
            accessibilityHint={t("mix.raise")}
            onPress={() => {
              void hapticLight();
              raise();
            }}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: PAGE.strip,
            }}
          />
        )}
      </Animated.View>
    </GestureDetector>
  );
}
