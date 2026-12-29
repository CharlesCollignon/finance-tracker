import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  useWindowDimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle } from "react-native-svg";

import {
  formatEuro,
  formatPercentLabel,
  formatSignedPercentOf,
  todayIsoLocal,
} from "@finance/core/constants";
import { monthShort } from "@finance/core/i18n/calendar-names";
import { EASE_STANDARD } from "@finance/core/motion";
import { PHONE_PALETTE, type Surface } from "@finance/core/phone-palettes";
import { reviewedYear, type YearReview } from "@finance/core/year-review";

import { AnimatedAmount } from "@/components/AnimatedAmount";
import { FADE_IN } from "@/components/motion/fade";
import { PrivateAmount } from "@/components/PrivateAmount";
import { ScreenError } from "@/components/ScreenError";
import { Button } from "@/components/ui/Button";
import { Press } from "@/components/ui/Press";
import { Screen, ScreenBody } from "@/components/ui/Screen";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { Text, type TextProps } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import { WEB_APP_URL } from "@/lib/env";
import { getYearReview } from "@/lib/queries";
import { supabase } from "@/lib/supabase";
import { shareYearImage } from "@/lib/year-review-share";
import { useAuth } from "@/providers/AuthProvider";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import {
  figureInset,
  figureSize,
  figureStyle,
  PAGE,
  readsDark,
} from "@/theme/pages";
import { ICON } from "@/theme/tokens";

/** How long a slide stays before the next one, when nothing holds it. */
const SLIDE_MS = 6500;
const EASING = Easing.bezier(...EASE_STANDARD);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type SlideId =
  | "intro"
  | "kept"
  | "closes"
  | "category"
  | "milestones"
  | "share";

/** Each slide on a ground of the pages' own; the image to share, on the sheet's. */
const SURFACES: Record<SlideId, Surface> = {
  intro: PHONE_PALETTE.month,
  kept: PHONE_PALETTE.wealth,
  closes: PHONE_PALETTE.ahead,
  category: PHONE_PALETTE.investments,
  milestones: PHONE_PALETTE.month,
  share: PHONE_PALETTE.sheet,
};

const SurfaceContext = createContext<Surface>(PHONE_PALETTE.month);
const useSurface = () => useContext(SurfaceContext);

/** Words in the slide's own ink, or its quieter one. */
function Ink({ soft = false, style, ...props }: TextProps & { soft?: boolean }) {
  const surface = useSurface();
  return (
    <Text
      style={[{ color: soft ? surface.soft : surface.ink }, style]}
      {...props}
    />
  );
}

/**
 * « Votre année », told as a story, as on the web: one slide a screen, each on
 * a colour of the pages, bars across the top filling as each one plays, a tap
 * on the right for the next and on the left for the one before, a swipe, a
 * hold to pause. The figures count up, the ring fills, the months light one
 * after the other, the bars grow, the milestones spring in — and the last
 * slide is the image to share (no amount in it), through the phone's own
 * share sheet.
 *
 * Under reduced motion every slide lands on its final state and nothing
 * plays by itself.
 */
export default function YearScreen() {
  const t = useT();
  const locale = useLocale();
  const { user } = useAuth();
  const close = useClose();
  const params = useLocalSearchParams<{ y?: string }>();
  const today = todayIsoLocal();
  const current = Number(today.slice(0, 4));
  const asked = Number(params.y);
  const year =
    Number.isInteger(asked) && asked >= 2000 && asked < current
      ? asked
      : (reviewedYear(today) ?? current - 1);

  const { data, error, loading, onRefresh } = useRefreshable(
    async () => (user ? await getYearReview(user.id, year, locale) : null),
    [user?.id, year, locale],
    { reads: ["transactions", "closes", "preferences"] },
  );

  if (!error && !loading && data) {
    return <Story year={year} review={data} onClose={close} />;
  }
  return (
    <Screen
      title={t("yearReview.title", { year })}
      menu={false}
      back={{ label: t("yearReview.close"), onPress: close }}
    >
      <ScreenBody>
        {error ? (
          <ScreenError message={error} onRetry={onRefresh} />
        ) : loading ? (
          <ScreenSkeleton rows={3} />
        ) : (
          <Text variant="muted" className="text-base">
            {t("yearReview.nothing", { year })}
          </Text>
        )}
      </ScreenBody>
    </Screen>
  );
}

/** Back to where the review was opened from, or to Mois. */
function useClose() {
  const router = useRouter();
  return useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }, [router]);
}

function Story({
  year,
  review,
  onClose,
}: {
  year: number;
  review: YearReview;
  onClose: () => void;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduce = useReducedMotion();

  const slides: SlideId[] = [
    "intro",
    ...(review.kept ? (["kept"] as const) : []),
    ...(review.closes.count > 0 ? (["closes"] as const) : []),
    ...(review.category ? (["category"] as const) : []),
    ...(review.milestones.length > 0 ? (["milestones"] as const) : []),
    "share",
  ];
  const last = slides.length - 1;
  const [index, setIndex] = useState(0);
  // Bumped on each visit, so a slide's figures count up again.
  const [visit, setVisit] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const playing = !paused && !reduce;
  const progress = useSharedValue(0);
  const slide = slides[index]!;
  const surface = SURFACES[slide];
  const ground = useAnimatedStyle(() => ({
    backgroundColor: withTiming(surface.ground, { duration: 320 }),
  }));

  const goTo = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(last, next));
      cancelAnimation(progress);
      progress.set(0);
      setIndex(clamped);
      setVisit((count) => count + 1);
    },
    [last, progress],
  );

  // The bar of the slide on screen fills while nothing holds it; full, the
  // story turns the page. The last slide waits for the reader.
  useEffect(() => {
    if (!playing || held || index === last) {
      cancelAnimation(progress);
      return;
    }
    const advance = () => goTo(index + 1);
    progress.set(
      withTiming(
        1,
        {
          duration: SLIDE_MS * (1 - progress.get()),
          easing: Easing.linear,
        },
        (finished) => {
          if (finished) {
            scheduleOnRN(advance);
          }
        },
      ),
    );
    return () => cancelAnimation(progress);
  }, [index, playing, held, last, goTo, progress]);

  const onTap = useCallback(
    (x: number) => goTo(index + (x < width * 0.3 ? -1 : 1)),
    [goTo, index, width],
  );
  const onSwipe = useCallback(
    (dx: number) => goTo(index + (dx < 0 ? 1 : -1)),
    [goTo, index],
  );

  const gesture = Gesture.Race(
    Gesture.Pan()
      .activeOffsetX([-25, 25])
      .onEnd((event) => {
        scheduleOnRN(onSwipe, event.translationX);
      }),
    Gesture.LongPress()
      .minDuration(250)
      .onStart(() => {
        scheduleOnRN(setHeld, true);
      })
      .onFinalize(() => {
        scheduleOnRN(setHeld, false);
      }),
    Gesture.Tap()
      .maxDuration(250)
      .onEnd((event, success) => {
        if (success) {
          scheduleOnRN(onTap, event.x);
        }
      }),
  );

  return (
    <SurfaceContext.Provider value={surface}>
      <StatusBar style={readsDark(surface.ground) ? "dark" : "light"} />
      <Animated.View
        style={[
          {
            flex: 1,
            paddingTop: insets.top + 12,
            paddingBottom: insets.bottom + 12,
          },
          ground,
        ]}
      >
        <View
          className="flex-row gap-1.5"
          style={{ paddingHorizontal: PAGE.gutter }}
        >
          {slides.map((id, position) => (
            <StoryBar
              key={id}
              state={
                position < index ? "done" : position === index ? "now" : "ahead"
              }
              progress={progress}
              full={position === last}
            />
          ))}
        </View>

        <View
          className="min-h-14 flex-row items-center justify-between gap-3 pt-2"
          style={{ paddingLeft: PAGE.gutter, paddingRight: PAGE.gutter - 12 }}
        >
          <Ink accessibilityRole="header" className="shrink font-semibold">
            {t("yearReview.title", { year })}
          </Ink>
          <View className="flex-row items-center">
            {index < last && !reduce ? (
              <RoundButton
                icon={playing ? "pause" : "play"}
                label={playing ? t("yearReview.pause") : t("yearReview.play")}
                onPress={() => setPaused((value) => !value)}
              />
            ) : null}
            <RoundButton
              icon="close"
              label={t("yearReview.close")}
              onPress={onClose}
            />
          </View>
        </View>

        <GestureDetector gesture={gesture}>
          <View style={{ flex: 1 }} collapsable={false}>
            {/* Large text on a short phone: the slide scrolls rather than
                losing its end. */}
            <ScrollView
              key={`${slide}:${visit}`}
              alwaysBounceVertical={false}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
                justifyContent: "center",
                paddingHorizontal: PAGE.gutter,
                paddingVertical: 16,
              }}
            >
              <Animated.View
                entering={FADE_IN}
                className="gap-7"
                accessibilityLiveRegion="polite"
              >
                {slide === "intro" ? <IntroSlide year={year} /> : null}
                {slide === "kept" ? <KeptSlide review={review} /> : null}
                {slide === "closes" ? <ClosesSlide review={review} /> : null}
                {slide === "category" ? (
                  <CategorySlide review={review} />
                ) : null}
                {slide === "milestones" ? (
                  <MilestonesSlide review={review} />
                ) : null}
                {slide === "share" ? (
                  <ShareSlide year={year} onReplay={() => goTo(0)} />
                ) : null}
              </Animated.View>
            </ScrollView>
          </View>
        </GestureDetector>

        <View
          className="flex-row items-center justify-between"
          style={{ paddingHorizontal: PAGE.gutter - 12 }}
        >
          <RoundButton
            icon="chevron-back"
            label={t("yearReview.previous")}
            onPress={() => goTo(index - 1)}
            disabled={index === 0}
          />
          <Ink className="text-sm font-medium">
            {t("yearReview.slideOf", {
              step: index + 1,
              total: slides.length,
            })}
          </Ink>
          <RoundButton
            icon="chevron-forward"
            label={t("yearReview.next")}
            onPress={() => goTo(index + 1)}
            disabled={index === last}
          />
        </View>
      </Animated.View>
    </SurfaceContext.Provider>
  );
}

/** One slide's bar: filled behind, filling now, empty ahead. */
function StoryBar({
  state,
  progress,
  full,
}: {
  state: "done" | "now" | "ahead";
  progress: SharedValue<number>;
  /** The last slide's, which waits for the reader and so shows full. */
  full: boolean;
}) {
  const { ink } = useSurface();
  const filling = useAnimatedStyle(() => ({
    transform: [{ scaleX: full ? 1 : progress.get() }],
  }));
  return (
    <View
      className="h-1.5 flex-1 overflow-hidden rounded-full"
      style={{ backgroundColor: `${ink}2e` }}
    >
      {state === "ahead" ? null : (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              borderRadius: 999,
              backgroundColor: ink,
              transformOrigin: "left",
            },
            state === "now" ? filling : null,
          ]}
        />
      )}
    </View>
  );
}

function RoundButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: "pause" | "play" | "close" | "chevron-back" | "chevron-forward";
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { ink } = useSurface();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="h-12 w-12 items-center justify-center rounded-full"
    >
      <Ionicons
        name={icon}
        size={ICON.xl}
        color={disabled ? `${ink}4d` : ink}
      />
    </Press>
  );
}

/** A part of a slide, arriving after the one before. */
function Rise({ order, children }: { order: number; children: ReactNode }) {
  return (
    <Animated.View
      entering={FadeIn.delay(150 + order * 120)
        .duration(450)
        .easing(EASING)}
    >
      {children}
    </Animated.View>
  );
}

function SlideTitle({ children }: { children: string }) {
  return (
    <Rise order={0}>
      <Ink className="text-lg font-semibold">{children}</Ink>
    </Rise>
  );
}

/**
 * A slide's figure is set as large as a page's own, and never cut: drawn
 * without a class, whose line height would be the words'.
 */
const HERO = 96;

function useHero(text: string) {
  const { ink } = useSurface();
  const { width } = useWindowDimensions();
  const size = figureSize(text, width - PAGE.gutter * 2, HERO);
  return [figureStyle(size), { color: ink, marginLeft: figureInset(size) }];
}

function IntroSlide({ year }: { year: number }) {
  const t = useT();
  const { ink } = useSurface();
  const { width } = useWindowDimensions();
  const size = figureSize(String(year), width - PAGE.gutter * 2, 168);
  return (
    <>
      <Rise order={0}>
        <Ink className="text-lg font-semibold">{t("nav.yearReview")}</Ink>
      </Rise>
      <View
        className="flex-row"
        style={{ marginLeft: figureInset(size) }}
        accessible
        accessibilityLabel={String(year)}
      >
        {String(year)
          .split("")
          .map((digit, position) => (
            <Animated.Text
              key={position}
              entering={FadeIn.delay(200 + position * 90).duration(450)}
              maxFontSizeMultiplier={1}
              style={[figureStyle(size), { color: ink }]}
            >
              {digit}
            </Animated.Text>
          ))}
      </View>
      <Rise order={4}>
        <Ink className="text-lg">{t("yearReview.lead")}</Ink>
      </Rise>
      <Rise order={8}>
        <Ink soft>{t("yearReview.tapToStart")}</Ink>
      </Rise>
    </>
  );
}

function KeptSlide({ review }: { review: YearReview }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const kept = review.kept!;
  const hero = useHero(format(kept.amount));
  const rate = kept.rate === null ? null : Math.max(0, Math.min(1, kept.rate));
  return (
    <>
      <SlideTitle>{t("yearReview.keptTitle")}</SlideTitle>
      <Rise order={1}>
        <AnimatedAmount
          value={kept.amount}
          startFrom={0}
          format={format}
          style={hero}
          numberOfLines={1}
          maxFontSizeMultiplier={1}
        />
        <Ink className="pt-1 text-lg">
          {t("yearReview.keptCaption", { year: review.year })}
        </Ink>
      </Rise>
      {rate !== null ? (
        <Rise order={2}>
          <View className="flex-row items-center gap-5">
            <Ring
              value={rate}
              label={formatPercentLabel(Math.round(rate * 100), locale)}
            />
            <Ink className="min-w-0 flex-1 text-lg">
              {t("yearReview.rateOfIncome")}
            </Ink>
          </View>
        </Rise>
      ) : null}
      <Rise order={3}>
        <Ink soft>
          {t(
            kept.source === "closes"
              ? "yearReview.keptFromCloses"
              : "yearReview.keptFromRecorded",
          )}
        </Ink>
      </Rise>
    </>
  );
}

/** A ring that fills to a share, its figure in the middle. */
function Ring({ value, label }: { value: number; label: string }) {
  const { ink } = useSurface();
  const size = 124;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = useSharedValue(0);
  useEffect(() => {
    filled.set(
      withDelay(500, withTiming(value, { duration: 1400, easing: EASING })),
    );
  }, [filled, value]);
  const props = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - filled.get()),
  }));
  return (
    <View
      style={{ width: size, height: size }}
      className="items-center justify-center"
    >
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`${ink}1f`}
          strokeWidth={stroke}
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ink}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={props}
        />
      </Svg>
      <RNText
        maxFontSizeMultiplier={1}
        style={[figureStyle(34), { color: ink }]}
      >
        {label}
      </RNText>
    </View>
  );
}

function ClosesSlide({ review }: { review: YearReview }) {
  const t = useT();
  const locale = useLocale();
  const { ink } = useSurface();
  const hero = useHero(String(review.closes.count));
  return (
    <>
      <SlideTitle>{t("yearReview.closesTitle")}</SlideTitle>
      <Rise order={1}>
        <AnimatedAmount
          value={review.closes.count}
          startFrom={0}
          format={(value) => String(Math.round(value))}
          style={hero}
          maxFontSizeMultiplier={1}
        />
        <Ink className="pt-1 text-lg">
          {t("yearReview.closesCaption", { count: review.closes.count })}
        </Ink>
      </Rise>
      {/* The twelve months, lit one after the other: closed, won, and the
          longest run of them full. */}
      <View className="flex-row flex-wrap" style={{ rowGap: 16 }}>
        {review.months.map((month, position) => (
          <View
            key={month.monthKey}
            className="items-center gap-1.5"
            style={{ width: "16.66%" }}
          >
            <Animated.View
              entering={ZoomIn.delay(450 + position * 70)
                .springify()
                .damping(13)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: month.inBestRun
                  ? ink
                  : month.won
                    ? `${ink}8c`
                    : month.closed
                      ? `${ink}4d`
                      : `${ink}1a`,
              }}
            />
            <Ink variant="micro" maxFontSizeMultiplier={1.1}>
              {monthShort(Number(month.monthKey.slice(5, 7)), locale)}
            </Ink>
          </View>
        ))}
      </View>
      {review.closes.bestRun > 0 ? (
        <Rise order={6}>
          <Ink className="text-lg">
            {t("yearReview.bestRun", { count: review.closes.bestRun })}
          </Ink>
        </Rise>
      ) : null}
    </>
  );
}

function CategorySlide({ review }: { review: YearReview }) {
  const t = useT();
  const locale = useLocale();
  const format = useFormatCurrency();
  const category = review.category!;
  const figure =
    category.kind === "share"
      ? formatPercentLabel(Math.round(category.share * 100), locale)
      : formatSignedPercentOf(category.change, locale, 0);
  const hero = useHero(figure);

  if (category.kind === "share") {
    return (
      <>
        <SlideTitle>{t("yearReview.categoryTitle")}</SlideTitle>
        <Rise order={1}>
          <RNText maxFontSizeMultiplier={1} style={hero}>
            {figure}
          </RNText>
          <Ink className="pt-1 text-lg">
            {t("yearReview.categoryShareCaption", { name: category.name })}
          </Ink>
        </Rise>
        <Bar
          label={category.name}
          amount={format(category.amount)}
          ratio={category.share}
          order={2}
        />
      </>
    );
  }

  const widest = Math.max(category.before, category.after);
  return (
    <>
      <SlideTitle>{t("yearReview.categoryTitle")}</SlideTitle>
      <Rise order={1}>
        <RNText maxFontSizeMultiplier={1} style={hero}>
          {figure}
        </RNText>
        <Ink className="pt-1 text-lg">{category.name}</Ink>
      </Rise>
      <View className="gap-5">
        <Bar
          label={String(review.year - 1)}
          amount={format(category.before)}
          ratio={category.before / widest}
          faint
          order={2}
        />
        <Bar
          label={String(review.year)}
          amount={format(category.after)}
          ratio={category.after / widest}
          order={3}
        />
      </View>
    </>
  );
}

/** One year's bar, growing to its length. */
function Bar({
  label,
  amount,
  ratio,
  faint = false,
  order,
}: {
  label: string;
  amount: string;
  ratio: number;
  /** The year before: there to be compared with. */
  faint?: boolean;
  order: number;
}) {
  const { ink } = useSurface();
  const grown = useSharedValue(0);
  useEffect(() => {
    grown.set(
      withDelay(
        400 + order * 150,
        withTiming(Math.max(0.02, ratio), { duration: 1100, easing: EASING }),
      ),
    );
  }, [grown, ratio, order]);
  const style = useAnimatedStyle(() => ({ width: `${grown.get() * 100}%` }));
  return (
    <Rise order={order}>
      <View className="gap-2">
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-3">
          <Ink className="shrink font-medium">{label}</Ink>
          <PrivateAmount
            className="text-base font-semibold"
            style={{ color: ink }}
          >
            {amount}
          </PrivateAmount>
        </View>
        <View
          className="h-5 overflow-hidden rounded-full"
          style={{ backgroundColor: `${ink}1f` }}
        >
          <Animated.View
            style={[
              {
                height: "100%",
                borderRadius: 999,
                backgroundColor: faint ? `${ink}80` : ink,
              },
              style,
            ]}
          />
        </View>
      </View>
    </Rise>
  );
}

function MilestonesSlide({ review }: { review: YearReview }) {
  const t = useT();
  const locale = useLocale();
  const { ink } = useSurface();
  return (
    <>
      <SlideTitle>{t("yearReview.milestonesTitle")}</SlideTitle>
      <View className="flex-row flex-wrap gap-2.5">
        {review.milestones.map((amount, position) => (
          <Animated.View
            key={amount}
            entering={ZoomIn.delay(300 + position * 180)
              .springify()
              .damping(12)}
            className="rounded-card px-5 py-4"
            style={{ backgroundColor: `${ink}1f` }}
          >
            <PrivateAmount
              maxFontSizeMultiplier={1.1}
              style={[figureStyle(40), { color: ink }]}
            >
              {formatEuro(amount, locale)}
            </PrivateAmount>
          </Animated.View>
        ))}
      </View>
      <Rise order={3}>
        <Ink className="text-lg">
          {t("yearReview.milestonesCaption", {
            count: review.milestones.length,
          })}
        </Ink>
      </Rise>
    </>
  );
}

/** The image to share, the share sheet, and the way back in. */
function ShareSlide({ year, onReplay }: { year: number; onReplay: () => void }) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const [sharing, setSharing] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  // The image is drawn for the account in the token, as the share sheet's is.
  useEffect(() => {
    let current = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (current) {
        setToken(data.session?.access_token ?? null);
      }
    });
    return () => {
      current = false;
    };
  }, []);

  async function share() {
    setSharing(true);
    const outcome = await shareYearImage(year, locale, t("yearReview.imageTitle", { year }));
    setSharing(false);
    if (outcome === "failed") {
      toast(t("bankConnect.unreachable"), "error");
    }
  }

  return (
    <View className="gap-6">
      <SlideTitle>{t("yearReview.shareTitle")}</SlideTitle>
      {WEB_APP_URL && token ? (
        <Animated.View
          entering={FadeIn.delay(250).duration(450)}
          className="items-center"
        >
          <Image
            source={{
              uri: `${WEB_APP_URL}/api/year-review/image?y=${year}&l=${locale}`,
              headers: { Authorization: `Bearer ${token}` },
            }}
            accessibilityLabel={t("yearReview.imageTitle", { year })}
            style={{ width: 216, height: 270, borderRadius: 24 }}
          />
        </Animated.View>
      ) : null}
      <Rise order={3}>
        <Ink soft>{t("yearReview.shareHint")}</Ink>
      </Rise>
      <Rise order={4}>
        <View className="gap-3">
          <Button
            label={t("yearReview.share")}
            icon="share-outline"
            size="lg"
            disabled={sharing}
            onPress={() => void share()}
          />
          <Button
            label={t("yearReview.replay")}
            icon="refresh"
            variant="secondary"
            size="lg"
            onPress={onReplay}
          />
        </View>
      </Rise>
    </View>
  );
}
