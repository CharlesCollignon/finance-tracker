import type { Key } from "@finance/core/i18n/t";

/**
 * The three pages, the phone's own (`docs/decisions/0031-web-mirrors-the-phone.md`):
 * where you stand this month, what you own, and what comes next. Everything
 * else is a screen behind one of them, reached from it and leading back to
 * it, so the nav holds three names at every width.
 *
 * The addresses are the old ones. `/bearing` was « Le point » and the
 * bookmarks, the installed app and the notifications already sent still name
 * it.
 */
export interface NavScreen {
  href: string;
  labelKey: Key;
}

export type PageName = "month" | "wealth" | "ahead";

export interface NavPage {
  name: PageName;
  href: string;
  labelKey: Key;
  /** The screens behind it, each its own address. */
  behind: readonly NavScreen[];
}

export const PAGES: readonly NavPage[] = [
  {
    name: "month",
    href: "/bearing",
    labelKey: "mix.month",
    behind: [
      { href: "/calendar", labelKey: "nav.ledgerCalendar" },
      { href: "/transactions", labelKey: "nav.ledger" },
      { href: "/history", labelKey: "nav.ledgerByCategory" },
      { href: "/year", labelKey: "nav.yearReview" },
      { href: "/import", labelKey: "pages.import" },
      { href: "/categories", labelKey: "pages.categories" },
      { href: "/rules", labelKey: "rules.title" },
      { href: "/bank", labelKey: "pages.bank" },
    ],
  },
  {
    name: "wealth",
    href: "/wealth",
    labelKey: "mix.wealth",
    behind: [
      { href: "/investments", labelKey: "nav.wallets" },
      { href: "/investments/analysis", labelKey: "nav.walletsAnalysis" },
      { href: "/investments/look-through", labelKey: "nav.walletsLookThrough" },
      { href: "/property", labelKey: "nav.property" },
    ],
  },
  {
    name: "ahead",
    href: "/ahead",
    labelKey: "mix.ahead",
    behind: [
      { href: "/plan", labelKey: "nav.plan" },
      { href: "/recurring", labelKey: "nav.charges" },
    ],
  },
];

function under(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** The page `pathname` is, or null for a screen behind one and for the rest. */
export function pageAt(pathname: string): NavPage | null {
  return PAGES.find((page) => page.href === pathname) ?? null;
}

/**
 * The page a screen belongs to: itself, or the one it is behind. Null for
 * what is behind none of them — the profile, the questions — which the menu
 * opens.
 */
export function pageOf(pathname: string): NavPage | null {
  return (
    PAGES.find(
      (page) =>
        under(pathname, page.href) ||
        page.behind.some((screen) => under(pathname, screen.href)),
    ) ?? null
  );
}

/** Screens opened from another screen rather than from a page. */
const OPENED_FROM: readonly (readonly [prefix: string, from: string])[] = [
  ["/property/", "/property"],
  ["/import", "/transactions"],
  ["/rules", "/categories"],
];

/**
 * Where « Retour » leads from a screen: up to the screen it was opened from
 * when there is one, and otherwise to its page.
 */
export function backFrom(pathname: string): string {
  const from = OPENED_FROM.find(([prefix]) => pathname.startsWith(prefix));
  if (from) {
    return from[1];
  }
  return pageOf(pathname)?.href ?? "/bearing";
}

/**
 * The screens both a person and their shared space have, which read and
 * write as the owner on screen and draw the « Moi · Commun » switch
 * (`docs/plans/SHARED_SPACE_DESIGN.md`).
 */
const SHARED_PATHS = [
  "/bearing",
  "/transactions",
  "/calendar",
  "/history",
  "/recurring",
  "/categories",
  "/import",
  // What a space owns together (6c), and what it has set for the months to
  // come: both pages show the space's part and leave a person's out.
  "/wealth",
  "/property",
  "/ahead",
] as const;

export function isSharedPath(pathname: string): boolean {
  return SHARED_PATHS.some((path) => under(pathname, path));
}
