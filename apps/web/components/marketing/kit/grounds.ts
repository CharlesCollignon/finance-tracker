import {
  FEATURES_BASE,
  FEATURE_SLUGS,
} from "@/components/marketing/feature-slugs";

/**
 * The grounds a band can stand on: the app's own (`ground-*` in
 * globals.css). `sheet` is the dark one.
 */
export type Ground =
  | "month"
  | "wealth"
  | "ahead"
  | "savings"
  | "property"
  | "investments"
  | "sheet";

type FeatureId = keyof typeof FEATURE_SLUGS;

/** Which page of the app a feature stands behind; `everywhere` is all three. */
export type Family = "month" | "wealth" | "ahead" | "everywhere";

/** The menu's four blocks, the footer's columns, and a page's neighbours. */
export const FAMILIES: { id: Family; ground: Ground; pages: FeatureId[] }[] = [
  {
    id: "month",
    ground: "month",
    pages: ["bearing", "ledger", "month-close", "month-read"],
  },
  { id: "wealth", ground: "wealth", pages: ["wallets", "property"] },
  { id: "ahead", ground: "ahead", pages: ["charges", "plan"] },
  { id: "everywhere", ground: "sheet", pages: ["questions", "together"] },
];

export function familyOf(id: FeatureId) {
  return FAMILIES.find((family) => family.pages.includes(id))!;
}

/**
 * The ground a feature's own page opens on: its family's, but for the two
 * whose card in the app has a colour of its own, and the two that belong to
 * all three pages.
 */
export const FEATURE_GROUND: Record<FeatureId, Ground> = {
  bearing: "month",
  ledger: "month",
  "month-close": "month",
  "month-read": "month",
  wallets: "investments",
  property: "property",
  charges: "ahead",
  plan: "ahead",
  questions: "investments",
  together: "wealth",
};

/** What a page opens on, for the header's first paint. */
export function groundOfPath(pathname: string): Ground {
  if (pathname.startsWith(`${FEATURES_BASE}/`)) {
    const slug = pathname.slice(FEATURES_BASE.length + 1);
    const id = (Object.keys(FEATURE_SLUGS) as FeatureId[]).find(
      (key) => FEATURE_SLUGS[key] === slug,
    );
    return id ? FEATURE_GROUND[id] : "month";
  }
  if (pathname === "/blog") {
    return "ahead";
  }
  if (
    pathname.startsWith("/blog/entraide") &&
    !/\/(regles|moderation)$/.test(pathname)
  ) {
    return "month";
  }
  if (pathname.startsWith("/blog/") || pathname.startsWith("/nouveautes")) {
    return "wealth";
  }
  if (["/privacy", "/terms", "/mentions-legales"].includes(pathname)) {
    return "wealth";
  }
  return "month";
}
