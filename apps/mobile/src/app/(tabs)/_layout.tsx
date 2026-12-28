import { Ionicons } from "@expo/vector-icons";
import { Tabs, usePathname } from "expo-router";
import { useEffect, useRef, type ComponentProps } from "react";
import { Easing } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useTabBarHeight } from "@/theme/chrome";

import { SharedBackdrop } from "@/components/AppBackdrop";
import { barTabOf } from "@/components/layout/SurfaceTabs";
import {
  DesignTabBar,
  type DesignTab,
} from "@/components/layout/DesignTabBar";
import { useDesign } from "@/providers/DesignProvider";
import { WhatsNewSheet } from "@/components/nouveautes/WhatsNewSheet";
import { notifyDataChanged } from "@/lib/data-version";
import { recordAppOpened } from "@/lib/mutations";
import { MonthProvider } from "@/providers/MonthProvider";
import { QuickAddProvider } from "@/providers/QuickAddProvider";
import { ReminderProvider } from "@/providers/ReminderProvider";

import { useAppForeground } from "@/hooks/useAppForeground";
import { useFlag } from "@/hooks/useFlag";
import { useOwner } from "@/providers/OwnerProvider";
import { useTabBadges } from "@/hooks/useTabBadges";
import { useMonthFill } from "@/hooks/useMonthFill";
import { useT } from "@/providers/LocaleProvider";
import type { Key } from "@finance/core/i18n/t";
import { DURATION, EASE_STANDARD } from "@finance/core/motion";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

/**
 * How soon a second return counts as one. Long enough that flicking out to
 * copy an IBAN and back does not reload the screen twice; short enough that
 * someone who filed a row on the web and came straight back sees it.
 */
const RETURN_GAP_MS = 15_000;

type TabConfig = {
  name: string;
  /** The message key for the tab's label, not the label. */
  titleKey: Key;
  icon: IoniconName;
  iconInactive: IoniconName;
};

/**
 * Four surfaces, mirroring APP_NAV_ITEMS on web, then Immobilier for an
 * account with `property.track` (see the `property` screen below), then
 * Plan (`PLAN_TAB`), last.
 *
 * There were six, and one of them was not a destination: Calendar is the
 * Ledger seen by date, and it is now a view inside it — see SurfaceTabs.
 * Charges briefly went the same way, filed under Plan on the reasoning that a
 * standing charge is part of the plan. True about the data, wrong about the
 * use: it is the list people edit most often, and a tab away is the wrong
 * place for the app's most frequent destination. Profile lives in the header
 * account menu.
 *
 * Month left the bar for the same reason, then left the app entirely. It went
 * first because the bar holds five: the Bearing answers "where do I stand"
 * across all of them, and every one of its tiles was one press from the
 * surface that explained its figure. That surface is retired now — the press
 * opens a panel in place, on this tab, rather than navigating to a sixth
 * screen — so there is no `month` route left here to hide from the bar.
 */
const TABS: TabConfig[] = [
  {
    name: "index",
    titleKey: "nav.bearing",
    icon: "compass",
    iconInactive: "compass-outline",
  },
  // The Journal lands on its calendar (the owner's call, November 2026):
  // the list is the view one tab along, hidden from the bar below.
  {
    name: "calendar",
    titleKey: "nav.ledger",
    icon: "swap-horizontal",
    iconInactive: "swap-horizontal-outline",
  },
  {
    name: "recurring",
    titleKey: "nav.charges",
    icon: "repeat",
    iconInactive: "repeat-outline",
  },
  {
    name: "investments",
    titleKey: "nav.wallets",
    icon: "analytics",
    iconInactive: "analytics-outline",
  },
];

/**
 * Plan, last in the bar at the owner's ask (October 2026) — after Immobilier
 * when the account has it.
 */
const PLAN_TAB: TabConfig = {
  name: "planning",
  titleKey: "nav.plan",
  icon: "flag",
  iconInactive: "flag-outline",
};

/** The tabs that are a person's alone, hidden under « Commun ». */
const PERSONAL_TABS: ReadonlySet<string> = new Set(["planning", "investments"]);

const PROPERTY_TAB: TabConfig = {
  name: "property",
  titleKey: "nav.property",
  icon: "home",
  iconInactive: "home-outline",
};

/**
 * From one tab to the next: the screen left fades out, then the one asked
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

/*
 * The bar is drawn by the app in every design (`DesignTabBar`), docked and
 * opaque. Its height comes from theme/chrome, which the screens also pad
 * from, so the two cannot drift apart.
 */
export default function TabsLayout() {
  const t = useT();
  const reduce = useReducedMotion();
  // A change of design remounts the navigator, and its bar with it.
  const { design } = useDesign();
  const barHeight = useTabBarHeight();
  const badges = useTabBadges();
  const showProperty = useFlag("property.track");
  // Under « Commun », only the tabs a shared space has: no plan, no wallets
  // — those stay a person's.
  const { joint } = useOwner();
  // Which tab the screen in view belongs to. The bar's own `focused` is
  // true only for the route on screen, and the Ledger's and Placements'
  // other views are hidden routes, so it left the bar dark on them.
  const activeTab = barTabOf(usePathname());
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

  // The surfaces the bar draws, in its order: what « Commun » hides
  // and Immobilier without its flag are left out.
  const configs = [...TABS, PROPERTY_TAB, PLAN_TAB];
  const designTabs: DesignTab[] = configs
    .filter(
      ({ name }) =>
        !(joint && PERSONAL_TABS.has(name)) &&
        (showProperty || name !== PROPERTY_TAB.name),
    )
    .map(({ name, titleKey, icon, iconInactive }) => ({
      name,
      label: t(titleKey),
      icon,
      iconInactive,
      // Each question where it is answered: charges the bank looks to have
      // already paid on Le point, bank rows still waiting for a category on
      // the Ledger. A dot rather than a count: the numbers are on the
      // screens themselves.
      waiting:
        (name === "index" && badges.bearing > 0) ||
        (name === "calendar" && badges.ledger > 0),
    }));

  return (
    <ReminderProvider>
      <MonthProvider>
        <QuickAddProvider>
          <SharedBackdrop>
            <Tabs
              tabBar={(props) => (
                <DesignTabBar
                  {...props}
                  design={design}
                  tabs={designTabs}
                  active={activeTab}
                  barHeight={barHeight}
                />
              )}
              screenOptions={{
                headerShown: false,
                // Transparent over the one backdrop: see `SharedBackdrop`.
                sceneStyle: { backgroundColor: "transparent" },
                ...(reduce ? null : TAB_FADE),
              }}
            >
              {/* The bar's surfaces, in its order. Which of them the bar draws
                  is `designTabs` above. */}
              {configs.map(({ name, titleKey }) => (
                <Tabs.Screen
                  key={name}
                  name={name}
                  options={{ title: t(titleKey) }}
                />
              ))}
              {/* Views of the Ledger, not destinations of their own. */}
              <Tabs.Screen name="transactions" />
              <Tabs.Screen name="history" />
              {/* And two of Placements: what the accounts earn, how the money
                  is spread and what it costs; and what the funds are made of. */}
              <Tabs.Screen name="analysis" />
              <Tabs.Screen name="look-through" />
              {/* Reachable from the header account menu, not the tab bar. */}
              <Tabs.Screen name="profile" />
            </Tabs>
            {/* Once, after the APK was updated: what it brought. */}
            <WhatsNewSheet />
          </SharedBackdrop>
        </QuickAddProvider>
      </MonthProvider>
    </ReminderProvider>
  );
}
