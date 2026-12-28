/**
 * « Le blog »'s guides: MDX files in `content/guides/`, each exporting its
 * `metadata` (`GuideMeta`), listed here in the order the blog shows them.
 * French only, as decided with the owner
 * (2026-10-12): an English reader is told so above the text.
 *
 * Every guide explains and never advises (PRODUCT.md, commitment 3), and
 * every legal figure in one is sourced and dated (`<Sources>`).
 */
export const GUIDE_SLUGS = [
  "bilan-du-mois",
  "jour-de-lecture",
  "pea-cto-assurance-vie-per",
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

export type GuideRubrique = "mois" | "placements";

export interface GuideMeta {
  /** The whole of it, for a tab, a search engine and a shared link. */
  title: string;
  /** What it says, on the site: the end of the title, short enough to be set large. */
  heading: string;
  /** The figure it is about, as large as its band in the blog. */
  figure: string;
  /** The ground that band stands on. */
  ground: "month" | "wealth" | "investments";
  /** The lede before the text, and what search results show. */
  description: string;
  rubrique: GuideRubrique;
  /** ISO dates. */
  published: string;
  updated: string;
  /** Minutes to read, checked against the text by `guides.test.ts`. */
  minutes: number;
}

export const BLOG_HREF = "/blog";
export const BLOG_RSS_HREF = `${BLOG_HREF}/rss.xml`;

export function guideHref(slug: GuideSlug): string {
  return `${BLOG_HREF}/${slug}`;
}

export function isGuideSlug(slug: string): slug is GuideSlug {
  return (GUIDE_SLUGS as readonly string[]).includes(slug);
}
