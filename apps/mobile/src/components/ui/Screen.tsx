import Ionicons from "@expo/vector-icons/Ionicons";
import { useIsFocused } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import {
  Pressable,
  RefreshControl,
  useWindowDimensions,
  View,
  type FlatListProps,
  type ScrollViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { OwnerSwitch } from "@/components/OwnerSwitch";
import { OrbButton } from "@/components/pages/PageOrb";
import { PrivateAmount } from "@/components/PrivateAmount";
import { KeyboardRoom } from "@/components/ui/KeyboardRoom";
import { Text } from "@/components/ui/Text";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePagesOrNull } from "@/providers/PagesProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useTabBarClearance } from "@/theme/chrome";
import {
  figureInset,
  figureSize,
  figureStyle,
  PAGE,
  readsDark,
} from "@/theme/pages";

/**
 * The colour a screen's head is on: that of the page it is behind, or of the
 * card of Patrimoine it opens from. A screen of the menu, behind none of
 * them, stands on a plain one, a step above the sheet.
 */
export type Tone =
  | "month"
  | "wealth"
  | "ahead"
  | "savings"
  | "property"
  | "investments"
  | "plain";

const PLAIN: Surface = {
  ...PHONE_PALETTE.sheet,
  ground: PHONE_PALETTE.raised,
};

/** A step under the pages' own 84: the screen is one of what a page holds. */
const FIGURE_MAX = 72;
const FIGURE_HEIGHT = 78;
/** The figure once it has gone up beside the title. */
const SMALL_FIGURE = 34;
/** From the status bar to where the sheet can go. */
const BAR = PAGE.titleTop + PAGE.titleHeight + 8;

export interface HeadFigure {
  /** Null while it loads: the room is kept. */
  value: number | null;
  format: (value: number) => string;
  /** The figure under a finger, in place of the screen's own. */
  reading?: number | null;
  /** What it is made of, in one line or two. */
  line?: string;
  /** At the end of that line: the month before, the month after. */
  aside?: ReactNode;
}

interface Head {
  surface: Surface;
  figure: HeadFigure | null;
  under: ReactNode;
  /** How far the screen has scrolled. */
  offset: SharedValue<number>;
}

const HeadContext = createContext<Head | null>(null);

function useHead(): Head {
  const head = useContext(HeadContext);
  if (!head) {
    throw new Error("Only inside a Screen");
  }
  return head;
}

/** The ground and the inks of the head, for what stands in it. */
export function useHeadSurface(): Surface {
  return useHead().surface;
}

export interface ScreenProps {
  title?: string;
  /** In the title's place, on the head: a month that can be changed. */
  heading?: ReactNode;
  tone?: Tone;
  /** The one figure the screen is about, as the pages have theirs. */
  figure?: HeadFigure;
  /** On the head too, under the figure: the views of the screen. */
  under?: ReactNode;
  children?: ReactNode;
  /**
   * The orb and its menu, at the end of the header. Off where there is no
   * account yet: setting up.
   */
  menu?: boolean;
  /**
   * A screen pushed over another: a back chevron left of the title. A screen
   * behind the three pages has one without asking, back to its page.
   */
  back?: { label: string; onPress: () => void };
  /**
   * A screen both a person and their shared space have: for someone in a
   * space, « Moi · Commun » under the title.
   */
  shared?: boolean;
  /** A screen that is written in: what is under the bar makes room for the
   * keyboard. */
  typed?: boolean;
}

/**
 * Every screen that is not one of the three pages, built as they are: a head
 * in the page's colour, with the way back, the name, the orb and the one
 * figure the screen is about, and a dark sheet over it that holds the rest.
 *
 * The head's bar stays; everything under it scrolls, and the sheet goes up
 * under the bar with its corners still round. Its child is one of the bodies
 * below: `ScreenBody` scrolls, `ScreenList` is for many rows, `ScreenSheet`
 * stays put.
 */
export function Screen({
  title,
  heading,
  tone = "plain",
  figure,
  under,
  children,
  menu = true,
  back: ownBack,
  shared = false,
  typed = false,
}: ScreenProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  // Behind one of the three pages, the way back is to it.
  const pages = usePagesOrNull();
  const back =
    ownBack ??
    (pages ? { label: t("mix.back"), onPress: pages.leave } : undefined);
  const { space } = useOwner();
  const surface = tone === "plain" ? PLAIN : PHONE_PALETTE[tone];
  const offset = useSharedValue(0);
  const switchShown = shared && space !== null;
  const leave = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), HANDOVER, [1, 0], "clamp"),
  }));

  const head = useMemo<Head>(
    () => ({
      surface,
      figure: figure ?? null,
      under: switchShown ? (
        <>
          <View style={{ flexDirection: "row" }}>
            <OwnerSwitch surface={surface} />
          </View>
          {under}
        </>
      ) : (
        under
      ),
      offset,
    }),
    [surface, figure, under, offset, switchShown],
  );

  return (
    <HeadContext.Provider value={head}>
      {focused ? (
        <StatusBar style={readsDark(surface.ground) ? "dark" : "light"} />
      ) : null}
      <View style={{ flex: 1, backgroundColor: surface.ground }}>
        <View
          style={{
            height: insets.top + BAR,
            paddingTop: insets.top + PAGE.titleTop,
            paddingBottom: 8,
            paddingHorizontal: PAGE.gutter,
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
          }}
        >
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={back.label}
              onPress={() => back.onPress()}
              hitSlop={{ left: 14, top: 4, bottom: 4 }}
              className="active:opacity-60"
              style={{
                width: 34,
                height: PAGE.titleHeight,
                marginLeft: -8,
                justifyContent: "center",
              }}
            >
              <Ionicons name="chevron-back" size={26} color={surface.ink} />
            </Pressable>
          ) : null}
          <Animated.View
            style={[
              {
                flex: 1,
                minWidth: 0,
                flexDirection: "row",
                alignItems: "center",
              },
              figure ? leave : null,
            ]}
          >
            {heading ?? (
              // A long name, a property's own, takes a second line, then
              // shrinks, before it gives up its end.
              <Text
                accessibilityRole="header"
                className="min-w-0 shrink font-semibold"
                style={{ fontSize: 20, lineHeight: 23, color: surface.ink }}
                maxFontSizeMultiplier={1.1}
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.75}
              >
                {title}
              </Text>
            )}
          </Animated.View>
          {figure ? (
            <BarFigure
              left={PAGE.gutter + (back ? 30 : 0)}
              top={insets.top + PAGE.titleTop}
            />
          ) : null}
          {/* The orb stands where it does on the pages, its touch wider than
              it is. */}
          {menu ? <OrbButton style={{ marginRight: -11 }} /> : null}
        </View>
        {typed ? (
          <KeyboardRoom top={insets.top + BAR}>{children}</KeyboardRoom>
        ) : (
          children
        )}
      </View>
    </HeadContext.Provider>
  );
}

/** Where in the scroll the large figure leaves the small one its place. */
const HANDOVER = [FIGURE_HEIGHT * 0.45, FIGURE_HEIGHT * 0.85];

/**
 * The figure, small, in the title's place once the large one has gone up:
 * what the three pages do when their sheet is raised.
 */
function BarFigure({ left, top }: { left: number; top: number }) {
  const { figure, surface, offset } = useHead();
  const arrive = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), HANDOVER, [0, 1], "clamp"),
  }));
  if (!figure || figure.value === null) {
    return null;
  }
  return (
    <Animated.View
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[
        {
          position: "absolute",
          left,
          top,
          height: PAGE.titleHeight,
          justifyContent: "center",
        },
        arrive,
      ]}
    >
      <PrivateAmount
        numberOfLines={1}
        maxFontSizeMultiplier={1}
        style={[figureStyle(SMALL_FIGURE), { color: surface.ink }]}
      >
        {figure.format(figure.value)}
      </PrivateAmount>
    </Animated.View>
  );
}

/** What the head holds under its bar, and scrolls away with the sheet. */
function HeadContent() {
  const t = useT();
  const { figure, under, surface } = useHead();
  const { width } = useWindowDimensions();
  const { hidden, toggle } = usePrivacy();
  if (!figure && !under) {
    return null;
  }
  const size = figure
    ? figureSize(
        // The wider of the two, so it does not breathe under a finger.
        [figure.value ?? 0, figure.reading ?? 0]
          .map(figure.format)
          .reduce((one, other) => (other.length > one.length ? other : one)),
        width - PAGE.gutter * 2,
        FIGURE_MAX,
      )
    : 0;
  return (
    <View style={{ paddingHorizontal: PAGE.gutter, paddingBottom: 24 }}>
      {figure ? (
        <View style={{ height: FIGURE_HEIGHT, justifyContent: "center" }}>
          {figure.value === null ? null : (
            <Pressable
              accessibilityRole="button"
              accessibilityHint={
                hidden ? t("common.showAmounts") : t("common.hideAmounts")
              }
              onPress={() => toggle()}
              style={{ alignSelf: "flex-start", marginLeft: figureInset(size) }}
            >
              {figure.reading == null ? (
                <AnimatedAmount
                  value={figure.value}
                  format={figure.format}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1}
                  style={[figureStyle(size), { color: surface.ink }]}
                />
              ) : (
                <PrivateAmount
                  numberOfLines={1}
                  maxFontSizeMultiplier={1}
                  style={[figureStyle(size), { color: surface.ink }]}
                >
                  {figure.format(figure.reading)}
                </PrivateAmount>
              )}
            </Pressable>
          )}
        </View>
      ) : null}
      {figure?.line || figure?.aside ? (
        <View
          style={{
            minHeight: figure.aside ? 44 : 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
          }}
        >
          <Text
            accessibilityLiveRegion="polite"
            className="font-medium"
            style={{
              flex: 1,
              fontSize: 16,
              lineHeight: 22,
              color: surface.ink,
            }}
          >
            {figure.line}
          </Text>
          {figure.aside}
        </View>
      ) : null}
      {under ? (
        <View style={{ paddingTop: figure ? 20 : 4, gap: 16 }}>{under}</View>
      ) : null}
    </View>
  );
}

const SHEET: ViewStyle = {
  backgroundColor: PHONE_PALETTE.sheet.ground,
  borderTopLeftRadius: PAGE.radius,
  borderTopRightRadius: PAGE.radius,
  paddingTop: 28,
};

/**
 * The head's two corners over the sheet's: scrolled up, the sheet still ends
 * in the round it started with instead of a straight cut.
 */
function SheetCorners() {
  const { surface } = useHead();
  const { width } = useWindowDimensions();
  const r = PAGE.radius;
  return (
    <Svg
      pointerEvents="none"
      width={width}
      height={r}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <Path d={`M0,0 H${r} A${r},${r} 0 0 0 0,${r} Z`} fill={surface.ground} />
      <Path
        d={`M${width},0 H${width - r} A${r},${r} 0 0 1 ${width},${r} Z`}
        fill={surface.ground}
      />
    </Svg>
  );
}

/** What a body hands its `onScroll`, for the figure to go up into the bar. */
function useScreenScroll() {
  const { offset } = useHead();
  return useAnimatedScrollHandler((event) => {
    offset.set(event.contentOffset.y);
  });
}

/** The room under the last row: the dock's, or the system bar's. */
export function useSheetFoot(extra = 32): number {
  const insets = useSafeAreaInsets();
  const underDock = usePagesOrNull() !== null;
  const dock = useTabBarClearance(extra);
  return underDock ? dock : insets.bottom + extra;
}

export interface ScreenBodyProps extends Omit<
  ScrollViewProps,
  "refreshControl"
> {
  /** Between one part of the sheet and the next. */
  gap?: number;
  /** Dragging down reads everything again. */
  refresh?: { refreshing: boolean; onRefresh: () => void };
}

/** The usual body: the head's figure, then the sheet, scrolling as one. */
export function ScreenBody({
  gap = 36,
  refresh,
  children,
  ...props
}: ScreenBodyProps) {
  const { surface } = useHead();
  const onScroll = useScreenScroll();
  const foot = useSheetFoot();
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        {...props}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          refresh ? (
            <RefreshControl
              refreshing={refresh.refreshing}
              onRefresh={refresh.onRefresh}
            />
          ) : undefined
        }
        style={{ flex: 1, backgroundColor: surface.ground }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <HeadContent />
        <View
          style={[
            SHEET,
            {
              flexGrow: 1,
              paddingHorizontal: PAGE.gutter,
              paddingBottom: foot,
              gap,
            },
          ]}
        >
          {children}
        </View>
      </Animated.ScrollView>
      <SheetCorners />
    </View>
  );
}

export interface ScreenListProps<T> extends Omit<
  FlatListProps<T>,
  "refreshControl" | "ListHeaderComponent" | "onScroll" | "CellRendererComponent"
> {
  /** At the top of the sheet, over the first row, inside its margin. */
  top?: ReactNode;
  refresh?: { refreshing: boolean; onRefresh: () => void };
}

/**
 * The body of a screen that lists many things: the head, the sheet's top and
 * the rows, scrolling as one. The rows run to the sheet's edges and bring
 * their own margin (`PageRow`, `SwipeRow`).
 */
export function ScreenList<T>({
  top,
  refresh,
  contentContainerStyle,
  ...props
}: ScreenListProps<T>) {
  const { surface } = useHead();
  const onScroll = useScreenScroll();
  const foot = useSheetFoot();
  return (
    <View style={{ flex: 1 }}>
      <Animated.FlatList
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        {...props}
        onScroll={onScroll}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <>
            {/* The head's colour goes on under the sheet's corners and no
                further: a sheet over all of it let a line of it through. */}
            <View
              style={{
                paddingBottom: PAGE.radius,
                backgroundColor: surface.ground,
              }}
            >
              <HeadContent />
            </View>
            <View
              style={[
                SHEET,
                {
                  marginTop: -PAGE.radius,
                  // With nothing at its top, still over all the head's colour.
                  minHeight: PAGE.radius,
                  paddingHorizontal: PAGE.gutter,
                },
              ]}
            >
              {top}
            </View>
          </>
        }
        refreshControl={
          refresh ? (
            <RefreshControl
              refreshing={refresh.refreshing}
              onRefresh={refresh.onRefresh}
            />
          ) : undefined
        }
        style={{ flex: 1, backgroundColor: surface.ground }}
        contentContainerStyle={[
          {
            flexGrow: 1,
            paddingBottom: foot,
            backgroundColor: PHONE_PALETTE.sheet.ground,
          },
          contentContainerStyle,
        ]}
      />
      <SheetCorners />
    </View>
  );
}

/** A sheet that stays put, for a screen that lays out its own inside. */
export function ScreenSheet({ children }: { children: ReactNode }) {
  return (
    <>
      <HeadContent />
      <View style={[SHEET, { flex: 1, paddingTop: 0, overflow: "hidden" }]}>
        {children}
      </View>
    </>
  );
}
