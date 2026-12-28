import { usePathname, useRouter, type Href } from "expo-router";
import type { Key } from "@finance/core/i18n/t";

import { HeadSegments } from "@/components/ui/HeadSegments";
import { useT } from "@/providers/LocaleProvider";

export interface SurfaceTab {
  href: Href;
  /** The message key for the tab's label, not the label. */
  labelKey: Key;
}

/**
 * The views of one surface, side by side across the screen's head.
 *
 * Routes rather than local state, so each view keeps its own address and the
 * back gesture means what it says.
 */
export function SurfaceTabs({ tabs }: { tabs: readonly SurfaceTab[] }) {
  const t = useT();
  const pathname = usePathname();
  const router = useRouter();
  return (
    <HeadSegments
      segments={tabs.map((tab) => ({
        key: String(tab.href),
        label: t(tab.labelKey),
        selected: pathname === String(tab.href),
        onPress: () => router.replace(tab.href),
      }))}
    />
  );
}

/** The Ledger's views: the same record, looked at three ways. */
export const LEDGER_TABS: readonly SurfaceTab[] = [
  { href: "/calendar", labelKey: "nav.ledgerCalendar" },
  { href: "/transactions", labelKey: "nav.ledgerList" },
  // Cast until the typed-routes list next regenerates with the new files.
  { href: "/history" as Href, labelKey: "mix.tileCategories" },
];

/**
 * Placements' views: the accounts; what they earn, how the money is spread
 * and what it costs; and what the funds are made of. All live inside the
 * tabs, as the Ledger's do, so the dock stays on every one.
 */
export const WALLET_TABS: readonly SurfaceTab[] = [
  { href: "/investments", labelKey: "nav.walletsPositions" },
  // Cast until the typed-routes list next regenerates with the new files.
  { href: "/analysis" as Href, labelKey: "nav.walletsAnalysis" },
  { href: "/look-through" as Href, labelKey: "nav.walletsLookThrough" },
];
