import type {
  ChangeKind,
  ChangePlatform,
  ChangelogEntry,
} from "@finance/core/changelog";
import { changeText } from "@finance/core/changelog";
import { monthLong } from "@finance/core/i18n/calendar-names";
import type { Locale } from "@finance/core/i18n/locale";
import {
  getLandingPage,
  isLandingPageId,
  type LandingPageId,
} from "@/components/marketing/landing-copy";
import type { NouveautesCopy } from "@/components/marketing/nouveautes-copy";

/**
 * An entry as the page draws it: in the reader's language, and its feature page checked against the site's own list — an id
 * the site has no page for draws no link and no screen.
 */
export interface RiverEntry {
  id: string;
  date: string;
  kind: ChangeKind;
  platforms: readonly ChangePlatform[];
  feature: { id: LandingPageId; title: string } | null;
  featured: boolean;
  title: string;
  body: string;
  detail: string | null;
}

export function riverEntry(entry: ChangelogEntry, locale: Locale): RiverEntry {
  const text = changeText(entry, locale);
  const feature =
    entry.feature && isLandingPageId(entry.feature)
      ? {
          id: entry.feature,
          title: getLandingPage(entry.feature, locale).title,
        }
      : null;
  return {
    id: entry.id,
    date: entry.date,
    kind: entry.kind,
    platforms: entry.platforms,
    feature,
    featured: Boolean(entry.featured && feature),
    title: text.title,
    body: text.body,
    detail: text.detail ?? null,
  };
}

/** « 5 octobre », « 1er octobre », "5 October": a day said with its month. */
export function dayAndMonth(iso: string, locale: Locale): string {
  const [, month, day] = iso.split("-").map(Number);
  return `${locale === "fr" && day === 1 ? "1er" : day} ${monthLong(month!, locale)}`;
}

/** « Nouveau, web et téléphone »: what kind of change it is, and where. */
export function entryKind(entry: RiverEntry, copy: NouveautesCopy): string {
  const where =
    entry.platforms.length > 1 ? "both" : (entry.platforms[0] ?? "both");
  return `${copy.filters.kinds[entry.kind]}, ${copy.entry.where[where]}`;
}
