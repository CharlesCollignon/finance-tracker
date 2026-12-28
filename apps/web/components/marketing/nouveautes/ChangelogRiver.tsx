"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  changelogMonths,
  entriesSince,
  weekMonday,
  type ChangeKind,
  type ChangelogWeek,
  type ChangePlatform,
} from "@finance/core/changelog";
import type { Locale } from "@finance/core/i18n/locale";
import {
  changelogTarget,
  NO_TALLY,
  type ReactionTally,
} from "@finance/core/reactions";
import { markNouveautesSeen } from "@/lib/actions/nouveautes";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { Choice } from "@/components/marketing/feature/parts";
import {
  countLabel,
  type NouveautesCopy,
} from "@/components/marketing/nouveautes-copy";
import { EntryRow } from "@/components/marketing/nouveautes/EntryRow";
import { FeaturedEntry } from "@/components/marketing/nouveautes/FeaturedEntry";
import {
  dayAndMonth,
  type RiverEntry,
} from "@/components/marketing/nouveautes/river-entry";
import { GOTO_WEEK_EVENT } from "@/components/marketing/nouveautes/river-events";
import { FADE_HEIGHT } from "@/components/motion/fade";
import { cn } from "@/lib/utils";

/** The newest entry this browser has listed, and what was new on arrival. */
const SEEN_KEY = "pluclair.nouveautes.seen";
const FRESH_KEY = "pluclair.nouveautes.fresh";

/** The weeks listed first are those it takes to reach this many entries. */
const ENTRIES_FIRST = 15;

type KindFilter = "all" | ChangeKind;
type PlatformFilter = "all" | ChangePlatform;

/**
 * The list itself: every entry, newest first, week by week. The week's days
 * stand large beside its entries and hold there while they pass, on a
 * desktop; an entry is a line that opens in place, and a featured one a
 * block in its page's colour.
 *
 * Choosing a filter closes the lines that leave and opens the ones that come
 * back, so the list folds rather than being redrawn. What arrived since this
 * browser last listed the entries is marked, and said once above the
 * filters; the marker is kept in the browser and nowhere else.
 */
export function ChangelogRiver({
  entries,
  copy,
  locale,
  openId,
  accountFresh,
  tallies,
  signedIn,
}: {
  entries: RiverEntry[];
  /** Readers' reactions to each change, by `changelog:<id>`. */
  tallies: Record<string, ReactionTally>;
  /** Whether the reader may react, or is asked to sign in first. */
  signedIn: boolean;
  copy: NouveautesCopy;
  locale: Locale;
  /** An entry opened by its own address (`/nouveautes/<id>`). */
  openId: string | null;
  /**
   * Signed in: the entries new to the account, which this visit marks
   * read. Null for a visitor, whose marker is the browser's.
   */
  accountFresh: string[] | null;
}) {
  const [kind, setKind] = useState<KindFilter>("all");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [open, setOpen] = useState(
    openId ?? entries.find((entry) => !entry.featured)?.id ?? null,
  );
  const [whole, setWhole] = useState(openId !== null);
  const fresh = useFresh(entries, accountFresh);

  // Read: the account's marker moves to the newest entry, so the dot on its
  // menu goes here and on the phone.
  const newestId = entries[0]?.id;
  const tracked = accountFresh !== null;
  useEffect(() => {
    if (tracked && newestId) {
      void markNouveautesSeen(newestId);
    }
  }, [tracked, newestId]);
  const listRef = useRef<HTMLDivElement>(null);

  const weeks = useMemo(
    () =>
      changelogMonths(
        entries.filter(
          (entry) =>
            (kind === "all" || entry.kind === kind) &&
            (platform === "all" || entry.platforms.includes(platform)),
        ),
      ).flatMap((month) => month.weeks),
    [entries, kind, platform],
  );
  const shown = whole ? weeks : firstOf(weeks);

  const still = useReducedMotion() ?? false;

  /** Everything listed, then this entry or this week brought into view. */
  const goTo = useCallback(
    (selector: string) => {
      setKind("all");
      setPlatform("all");
      setWhole(true);
      window.setTimeout(() => {
        listRef.current
          ?.querySelector(selector)
          ?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      }, 60);
    },
    [still],
  );

  // Asked from the bars in the first band: show that week, whatever is
  // filtered.
  useEffect(() => {
    const onWeek = (event: Event) => {
      goTo(`[data-week="${(event as CustomEvent<string>).detail}"]`);
    };
    window.addEventListener(GOTO_WEEK_EVENT, onWeek);
    return () => window.removeEventListener(GOTO_WEEK_EVENT, onWeek);
  }, [goTo]);

  // An entry reached by its own address opens where it stands.
  useEffect(() => {
    if (openId) {
      document
        .getElementById(`entry-${openId}`)
        ?.scrollIntoView({ block: "center" });
    }
  }, [openId]);

  const firstFresh = entries.find((entry) => fresh.has(entry.id));

  return (
    <section aria-label={copy.river.label} className="site-in">
      <AnimatePresence initial={false}>
        {firstFresh ? (
          <m.div {...FADE_HEIGHT}>
            <button
              type="button"
              className={cn(CTA_BASE, CTA_SIZES.md, CTA_SOLID, "mb-6")}
              onClick={() => goTo(`#entry-${firstFresh.id}`)}
            >
              {countLabel(copy.fresh, fresh.size)}
            </button>
          </m.div>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <div
          role="group"
          aria-label={copy.filters.label}
          className="flex flex-wrap gap-2"
        >
          {(["all", "new", "better", "fixed"] as const).map((value) => (
            <Choice
              key={value}
              active={kind === value}
              onClick={() => setKind(value)}
            >
              {value === "all" ? copy.filters.all : copy.filters.kinds[value]}
            </Choice>
          ))}
        </div>
        <div
          role="group"
          aria-label={copy.filters.platformsLabel}
          className="flex flex-wrap gap-2"
        >
          {(["all", "web", "phone"] as const).map((value) => (
            <Choice
              key={value}
              active={platform === value}
              onClick={() => setPlatform(value)}
            >
              {value === "all"
                ? copy.filters.platformsAll
                : copy.filters.platforms[value]}
            </Choice>
          ))}
        </div>
      </div>

      <div ref={listRef}>
        <AnimatePresence initial={false}>
          {shown.map((week) => (
            <m.div key={week.start} className="overflow-clip" {...FADE_HEIGHT}>
              <div
                data-week={weekMonday(week.start)}
                className="grid scroll-mt-8 gap-x-12 gap-y-5 pt-16 wide:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] wide:pt-24"
              >
                <h2 className="site-big self-start text-[3.5rem] leading-[0.95] wide:sticky wide:top-30 wide:text-[clamp(4rem,6.4vw,6rem)]">
                  {weekTitle(week, locale)}
                </h2>
                <div>
                  <AnimatePresence initial={false}>
                    {week.entries.map((entry) => {
                      const Entry = entry.featured ? FeaturedEntry : EntryRow;
                      return (
                        <m.div
                          key={entry.id}
                          id={`entry-${entry.id}`}
                          className="scroll-mt-32 overflow-clip"
                          {...FADE_HEIGHT}
                        >
                          <Entry
                            entry={entry}
                            copy={copy}
                            fresh={fresh.has(entry.id)}
                            open={open === entry.id}
                            onToggle={() =>
                              setOpen(open === entry.id ? null : entry.id)
                            }
                            tally={
                              tallies[changelogTarget(entry.id)] ?? NO_TALLY
                            }
                            signedIn={signedIn}
                          />
                        </m.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </m.div>
          ))}
        </AnimatePresence>
      </div>

      {weeks.length === 0 ? (
        <p className="site-lead pt-20">{copy.river.empty}</p>
      ) : null}
      {weeks.length > shown.length ? (
        <button
          type="button"
          onClick={() => setWhole(true)}
          className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET, "mt-16")}
        >
          {copy.river.rest}
        </button>
      ) : null}
    </section>
  );
}

/**
 * The ids new since this browser last listed the entries.
 *
 * Worked out once per visit — on the first read of the session, from the
 * account's marker when signed in, else from the one this browser's last
 * visit left — and kept for the session, so a reload does not take the
 * highlight away; the browser's marker then moves to the newest entry.
 * Empty on the server, on a visitor's first visit (there is no « since »
 * yet), and wherever storage is refused.
 */
function useFresh(
  entries: RiverEntry[],
  accountFresh: string[] | null,
): ReadonlySet<string> {
  const newest = entries[0]?.id ?? "";
  const raw = useSyncExternalStore(
    subscribeNever,
    () => readFresh(entries, newest, accountFresh),
    () => "",
  );
  return useMemo(() => new Set(raw ? raw.split(",") : []), [raw]);
}

function subscribeNever(): () => void {
  return () => {};
}

function readFresh(
  entries: RiverEntry[],
  newest: string,
  accountFresh: string[] | null,
): string {
  try {
    const kept = window.sessionStorage.getItem(FRESH_KEY);
    if (kept !== null) {
      return kept;
    }
    const ids = (
      accountFresh ??
      entriesSince(entries, window.localStorage.getItem(SEEN_KEY)).map(
        (entry) => entry.id,
      )
    ).join(",");
    window.sessionStorage.setItem(FRESH_KEY, ids);
    window.localStorage.setItem(SEEN_KEY, newest);
    return ids;
  } catch {
    return "";
  }
}

function firstOf<T extends { entries: unknown[] }>(weeks: T[]): T[] {
  let listed = 0;
  return weeks.filter((week) => {
    const early = listed < ENTRIES_FIRST;
    listed += week.entries.length;
    return early;
  });
}

/** « 5 – 11 octobre », « 1er – 4 octobre », or one day alone. */
function weekTitle(week: ChangelogWeek<RiverEntry>, locale: Locale): string {
  const end = dayAndMonth(week.end, locale);
  return week.start === week.end
    ? end
    : `${dayAndMonth(week.start, locale).split(" ")[0]} – ${end}`;
}
