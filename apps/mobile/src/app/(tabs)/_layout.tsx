import { Tabs } from "expo-router";
import { useEffect, useRef, type ComponentProps } from "react";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";

import { SharedBackdrop } from "@/components/AppBackdrop";
import { Dock } from "@/components/pages/Dock";
import { WhatsNewSheet } from "@/components/nouveautes/WhatsNewSheet";
import { notifyDataChanged } from "@/lib/data-version";
import { recordAppOpened } from "@/lib/mutations";
import { MonthProvider } from "@/providers/MonthProvider";
import { PagesProvider } from "@/providers/PagesProvider";
import { QuickAddProvider } from "@/providers/QuickAddProvider";
import { ReminderProvider } from "@/providers/ReminderProvider";

import { useAppForeground } from "@/hooks/useAppForeground";
import { useTabBadges } from "@/hooks/useTabBadges";
import { useMonthFill } from "@/hooks/useMonthFill";
import { DURATION, EASE_STANDARD } from "@finance/core/motion";

/**
 * How soon a second return counts as one. Long enough that flicking out to
 * copy an IBAN and back does not reload the screen twice; short enough that
 * someone who filed a row on the web and came straight back sees it.
 */
const RETURN_GAP_MS = 15_000;

/**
 * The three pages (`index`), then every screen behind them. All are routes
 * of one navigator, so the dock stays under each, a link from a notification
 * or the widget lands on its address, and a screen once opened is kept.
 *
 * It was a bar of six tabs until December 2026
 * (`docs/decisions/0029-phone-le-mix.md`).
 */
const ROUTES = [
  "index",
  // Behind Mois.
  "month",
  "calendar",
  "transactions",
  "history",
  // Behind Patrimoine.
  "investments",
  "analysis",
  "look-through",
  "property",
  // Behind Demain.
  "recurring",
  "planning",
  // From the orb's menu.
  "profile",
] as const;

/**
 * From one screen to the next: the one left fades out, then the one asked
 * for fades in, on the app's own duration and curve — a fade through the
 * backdrop rather than a cross-fade. The scenes are transparent over one
 * shared ground, so two half-faded screens would have shown their figures
 * through each other.
 */
const TAB_FADE = {
  transitionSpec: {
    animation: "timing",
    config: {
      duration: DURATION.enter,
      easing: Easing.bezier(...EASE_STANDARD),
    },
  },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({
        inputRange: [-1, -0.5, 0, 0.5, 1],
        outputRange: [0, 0, 1, 0, 0],
      }),
    },
  }),
} satisfies ComponentProps<typeof Tabs>["screenOptions"];

export default function TabsLayout() {
  const reduce = useReducedMotion();
  const badges = useTabBadges();
  // The month's charges, written in when the app opens — there is no Apply
  // button any more.
  useMonthFill();
  // Coming back to the app is coming back to figures that may have moved
  // while it was away: the bank's overnight sync, a row filed on the web,
  // a day gone by. Nothing here can know which, so the screen in view reads
  // everything again, and the others when they are next shown.
  const lastReturn = useRef(0);
  useAppForeground(() => {
    const now = Date.now();
    if (now - lastReturn.current >= RETURN_GAP_MS) {
      lastReturn.current = now;
      notifyDataChanged();
      recordAppOpened();
    }
  });
  // And the first time the tabs are shown: opening the app from cold is not
  // a return to it.
  useEffect(() => {
    recordAppOpened();
  }, []);

  // Lines without a category and charges to confirm are both answered on
  // Mois. A dot rather than a count: the numbers are on the page itself.
  const waiting = [badges.bearing + badges.ledger > 0, false, false];

  return (
    <ReminderProvider>
      <MonthProvider>
        <QuickAddProvider>
          <PagesProvider>
            <SharedBackdrop>
              <Tabs
                tabBar={() => <Dock waiting={waiting} />}
                // The system's back leads to the pages from any screen.
                backBehavior="firstRoute"
                screenOptions={{
                  headerShown: false,
                  // Transparent over the one backdrop: see `SharedBackdrop`.
                  sceneStyle: { backgroundColor: "transparent" },
                  ...(reduce ? null : TAB_FADE),
                }}
              >
                {ROUTES.map((name) => (
                  <Tabs.Screen key={name} name={name} />
                ))}
              </Tabs>
              {/* Once, after the APK was updated: what it brought. */}
              <WhatsNewSheet />
            </SharedBackdrop>
          </PagesProvider>
        </QuickAddProvider>
      </MonthProvider>
    </ReminderProvider>
  );
}
