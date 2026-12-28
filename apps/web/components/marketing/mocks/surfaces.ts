import type { Key } from "@finance/core/i18n/t";
import {
  ArrowsLeftRight,
  ChartLine,
  Compass,
  House,
  Repeat,
  Target,
} from "@phosphor-icons/react";

/**
 * The bar the site's mocks draw: the app as it was before its three pages
 * (December 2026), six surfaces in a notch. The site keeps its look until it
 * is redrawn in turn, and this goes with it.
 */
const PROPERTY = {
  href: "/property",
  labelKey: "nav.property" satisfies Key,
  icon: House,
} as const;

const SURFACES = [
  { href: "/bearing", labelKey: "nav.bearing" satisfies Key, icon: Compass },
  {
    href: "/calendar",
    labelKey: "nav.ledger" satisfies Key,
    icon: ArrowsLeftRight,
  },
  { href: "/recurring", labelKey: "nav.charges" satisfies Key, icon: Repeat },
  {
    href: "/investments",
    labelKey: "nav.wallets" satisfies Key,
    icon: ChartLine,
  },
] as const;

const PLAN = {
  href: "/plan",
  labelKey: "nav.plan" satisfies Key,
  icon: Target,
} as const;

/** Immobilier joins the bar on its own screen; under « Commun », Plan and
 * Placements leave it. */
export function mockSurfaces(active: Key, space: boolean) {
  const items = [
    ...SURFACES,
    ...(active === PROPERTY.labelKey ? [PROPERTY] : []),
    PLAN,
  ];
  return space
    ? items.filter(
        (item) => item.href !== "/plan" && item.href !== "/investments",
      )
    : items;
}
