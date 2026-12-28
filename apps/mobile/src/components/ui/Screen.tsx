import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { cn } from "@/lib/cn";
import { AppBackdrop, useSharedBackdrop } from "@/components/AppBackdrop";
import { OrbButton } from "@/components/pages/PageOrb";
import { OwnerSwitch } from "@/components/OwnerSwitch";
import { Text } from "@/components/ui/Text";
import { hapticLight } from "@/lib/haptics";
import { CHROME_MAX_FONT_SCALE, useChromeFontScale } from "@/theme/chrome";
import { useThemeColors } from "@/theme/useThemeColors";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";
import { usePagesOrNull } from "@/providers/PagesProvider";

const INSET = {
  page: "px-4 pb-4 pt-2",
  scroll: "px-4 pt-2",
  none: "",
} as const;

export interface ScreenProps {
  title?: string;
  children?: ReactNode;
  /**
   * The air around the content: a page's own; a page whose list runs on under
   * the dock; or none, for one whose parts bring theirs. A prop and not a
   * class: `px-0` over `px-4` loses to it, and six screens were set in twice.
   */
  inset?: keyof typeof INSET;
  /**
   * The orb and its menu, at the end of the header. Off where there is no
   * account yet: signing in, setting up.
   */
  menu?: boolean;
  /**
   * A screen pushed over another: a back chevron left of the title. A screen
   * behind the three pages has one without asking, back to its page.
   */
  back?: { label: string; onPress: () => void };
  /**
   * A screen both a person and their shared space have: for someone in a
   * space, « Moi · Commun » takes the title's place.
   */
  shared?: boolean;
}

/** At the system's default text size; it grows with the setting below. */
const HEADER_HEIGHT = 60;

const TITLE_SIZE = 22;

/**
 * The shell of every screen that is not one of the three pages: one header,
 * the way back, the name, and the orb that opens the one menu. No band and
 * no rule under it: the header is the top of the page.
 *
 * The title sets its font size through `style` rather than a text-* class.
 * Tailwind's size utilities also set lineHeight, and on Android that clipped
 * the taller glyphs of this font; leaving lineHeight unset lets the platform
 * use the font's own metrics.
 *
 * Nothing here fades in. The navigators already fade one screen into the
 * next, and a second fade over a whole screen could stop short of its end and
 * leave everything on it dimmed.
 */
export function Screen({
  title,
  children,
  inset = "page",
  menu = true,
  back: ownBack,
  shared = false,
}: ScreenProps) {
  const t = useT();
  const colors = useThemeColors();
  // Behind one of the three pages, the way back is to it.
  const pages = usePagesOrNull();
  const back =
    ownBack ?? (pages ? { label: t("mix.back"), onPress: pages.leave } : undefined);
  const { space } = useOwner();
  const switchShown = shared && space !== null;
  // Under the tabs, the backdrop is the navigator's, drawn once.
  const sharedBackdrop = useSharedBackdrop();
  // The band is a fixed height holding text the user can scale, so it grows
  // with the setting, up to the bound the title is capped to.
  const headerHeight = Math.round(HEADER_HEIGHT * useChromeFontScale());

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className={cn("flex-1", !sharedBackdrop && "bg-background")}
    >
      {/* First child, so everything below paints over it. */}
      {sharedBackdrop ? null : <AppBackdrop />}
      {title || back || menu ? (
        <View
          className="flex-row items-center gap-1 pl-4 pr-2"
          style={{ height: headerHeight }}
        >
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={back.label}
              onPress={() => {
                void hapticLight();
                back.onPress();
              }}
              className="-ml-3 h-12 w-11 items-center justify-center rounded-full active:opacity-60"
            >
              <Ionicons
                name="chevron-back"
                size={26}
                color={colors.foreground}
              />
            </Pressable>
          ) : null}
          {/* A long name — a property's own — shrinks a little before it
              gives up its end. */}
          <View className="min-w-0 flex-1 flex-row items-center">
            {switchShown ? (
              <OwnerSwitch />
            ) : (
              <Text
                accessibilityRole="header"
                className="min-w-0 shrink font-semibold"
                style={{ fontSize: TITLE_SIZE }}
                maxFontSizeMultiplier={CHROME_MAX_FONT_SCALE}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                {title}
              </Text>
            )}
          </View>
          {menu ? <OrbButton /> : null}
        </View>
      ) : null}
      <View className={cn("flex-1", INSET[inset])}>{children}</View>
    </SafeAreaView>
  );
}
