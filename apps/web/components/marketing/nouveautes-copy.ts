import type { ChangeKind, ChangePlatform } from "@finance/core/changelog";
import type { Locale } from "@finance/core/i18n/locale";
import { nouveautesCopyFr } from "@/components/marketing/nouveautes-copy.fr";

/**
 * The words around « Nouveautés »: its title, its filters, what an entry's
 * buttons say. The entries themselves are in `@finance/core/changelog-entries`,
 * written in both languages there.
 *
 * Held to the site's rules (`landing-copy.ts`). `{count}`, `{days}` and
 * `{date}` are filled in where the words are used.
 */

export const NOUVEAUTES_HREF = "/nouveautes";

/** The feed, beside the page (`app/(marketing)/nouveautes/rss.xml`). */
export const NOUVEAUTES_RSS_HREF = `${NOUVEAUTES_HREF}/rss.xml`;

export function nouveautesEntryHref(id: string): string {
  return `${NOUVEAUTES_HREF}/${id}`;
}

export interface NouveautesCopy {
  meta: { title: string; description: string };
  hero: {
    title: string;
    intro: string;
    updatedToday: string;
    updatedYesterday: string;
    updatedDaysAgo: string;
    /** Under the number of entries. */
    since: string;
  };
  /** Under the number of a week's entries, when its bar is pointed at. */
  pulse: { one: string; many: string };
  filters: {
    label: string;
    all: string;
    kinds: Record<ChangeKind, string>;
    platformsLabel: string;
    platformsAll: string;
    platforms: Record<ChangePlatform, string>;
  };
  fresh: {
    one: string;
    many: string;
    badge: string;
  };
  river: {
    label: string;
    empty: string;
    /** The weeks not listed yet. */
    rest: string;
  };
  /** The reactions under a change, and the vote on « Bientôt ». */
  reactions: {
    label: string;
    love: string;
    useful: string;
    finally: string;
    want: string;
    signIn: string;
    signInCta: string;
    failed: string;
  };
  entry: {
    /** After its kind: « Nouveau, web et téléphone ». */
    where: Record<ChangePlatform | "both", string>;
    featurePage: string;
    copyLink: string;
    copied: string;
  };
  soon: { heading: string; intro: string };
  follow: {
    /** `{commits}`: how many changes to the code there have been. */
    body: string;
    rss: string;
    source: string;
  };
}

export const nouveautesCopy: NouveautesCopy = {
  meta: {
    title: "What's new",
    description:
      "What changes in Pluclair, week after week, on the web and on the phone.",
  },
  hero: {
    title: "What’s new",
    intro:
      "Pluclair moves nearly every week, on the web and on the phone. Here is what changed, newest first. Everything on this list already works.",
    updatedToday: "Updated today",
    updatedYesterday: "Updated yesterday",
    updatedDaysAgo: "Updated {days} days ago",
    since: "changes since {date}",
  },
  pulse: {
    one: "change, week of {date}",
    many: "changes, week of {date}",
  },
  filters: {
    label: "Show",
    all: "All",
    kinds: { new: "New", better: "Improved", fixed: "Fixed" },
    platformsLabel: "On",
    platformsAll: "Everywhere",
    platforms: { web: "Web", phone: "Phone" },
  },
  fresh: {
    one: "1 new since your last visit",
    many: "{count} new since your last visit",
    badge: "New for you",
  },
  river: {
    label: "Changes, newest first",
    empty: "Nothing here yet. Try another choice.",
    rest: "Everything before that",
  },
  reactions: {
    label: "React",
    love: "Love it",
    useful: "Useful",
    finally: "At last!",
    want: "I want this",
    signIn: "You need an account to react.",
    signInCta: "Sign in",
    failed: "That didn’t go through. Try again.",
  },
  entry: {
    where: { web: "web", phone: "phone", both: "web and phone" },
    featurePage: "See the page",
    copyLink: "Copy the link to this change",
    copied: "Link copied",
  },
  soon: {
    heading: "Coming soon",
    intro:
      "We’re on it. It isn’t open yet, but you can say what you’re waiting for.",
  },
  follow: {
    body: "Curious about how it’s made? All {commits} changes to the code can be read line by line.",
    rss: "RSS feed",
    source: "The code, on GitHub",
  },
};

export function nouveautesCopyFor(locale: Locale): NouveautesCopy {
  return locale === "en" ? nouveautesCopy : nouveautesCopyFr;
}

/** « 1 change » or « 4 changes ». */
export function countLabel(
  words: { one: string; many: string },
  count: number,
): string {
  return count === 1 ? words.one : words.many.replace("{count}", String(count));
}
