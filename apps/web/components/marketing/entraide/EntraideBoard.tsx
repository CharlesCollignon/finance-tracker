"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, useReducedMotion } from "motion/react";
import type { EntraideFilter, EntraideSort } from "@finance/core/entraide";
import type { EntraideCopy } from "@finance/core/entraide-copy";
import { loadMorePosts } from "@/lib/actions/entraide";
import type { EntraideCard } from "@/lib/entraide-cards";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
} from "@/components/marketing/cta-classes";
import { Composer } from "@/components/marketing/entraide/Composer";
import {
  ENTRAIDE_FILTER_PARAM,
  ENTRAIDE_SORT_PARAM,
} from "@/components/marketing/entraide/params";
import { PostRow } from "@/components/marketing/entraide/PostRow";
import { Choice } from "@/components/marketing/feature/parts";
import { Band } from "@/components/marketing/kit/Band";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";
import { Title } from "@/components/marketing/kit/Title";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { cn } from "@/lib/utils";

/** A page of the list, as `entraide_list` hands it. */
const PAGE = 20;

const FILTERS: readonly EntraideFilter[] = [
  "all",
  "unanswered",
  "solved",
  "shares",
];
const SORTS: readonly EntraideSort[] = ["recent", "useful"];

/**
 * Entraide in two bands. The first asks: its name, what it is for, and the
 * line to write a question on. The second is everything asked, on the dark:
 * the four doors and the two orders — kept in the address, so a view can be
 * shared — then the list. A published question goes to its top, and the page
 * goes to it.
 */
export function EntraideBoard({
  cards,
  filter,
  sort,
  copy,
  signedIn,
  handle,
  loginHref,
  rulesHref,
  guideSlug,
}: {
  cards: EntraideCard[];
  filter: EntraideFilter;
  sort: EntraideSort;
  copy: EntraideCopy;
  signedIn: boolean;
  handle: string | null;
  loginHref: string;
  rulesHref: string;
  guideSlug: string | null;
}) {
  const router = useRouter();
  const still = useReducedMotion() ?? false;
  const listRef = useRef<HTMLDivElement>(null);
  const [routing, startRouting] = useTransition();
  const [loading, setLoading] = useState(false);
  // What this visit added to the server's page: more of it, and what was
  // just published. Both start again when the view does.
  const view = `${filter}:${sort}`;
  const [shownFor, setShownFor] = useState(view);
  const [more, setMore] = useState<EntraideCard[]>([]);
  const [fresh, setFresh] = useState<EntraideCard[]>([]);
  const [exhausted, setExhausted] = useState(cards.length < PAGE);
  const [myHandle, setMyHandle] = useState(handle);
  if (shownFor !== view) {
    setShownFor(view);
    setMore([]);
    setFresh([]);
    setExhausted(cards.length < PAGE);
  }

  const freshIds = new Set(fresh.map((card) => card.id));
  const listed = [
    ...fresh,
    ...[...cards, ...more].filter((card) => !freshIds.has(card.id)),
  ];

  function go(next: { filter?: EntraideFilter; sort?: EntraideSort }) {
    const params = new URLSearchParams();
    const nextFilter = next.filter ?? filter;
    const nextSort = next.sort ?? sort;
    if (nextFilter !== "all") {
      params.set("filtre", ENTRAIDE_FILTER_PARAM[nextFilter]);
    }
    if (nextSort !== "recent") {
      params.set("tri", ENTRAIDE_SORT_PARAM[nextSort]);
    }
    const search = params.toString();
    startRouting(() => {
      router.push(search ? `?${search}` : "?", { scroll: false });
    });
  }

  async function showMore() {
    setLoading(true);
    const next = await loadMorePosts(filter, sort, cards.length + more.length);
    setLoading(false);
    setExhausted(next.length < PAGE);
    const known = new Set([...cards, ...more].map((card) => card.id));
    setMore((current) => [
      ...current,
      ...next.filter((card) => !known.has(card.id)),
    ]);
  }

  function published(card: EntraideCard) {
    setFresh((current) => [card, ...current]);
    setMyHandle((current) => current ?? card.handle);
    router.refresh();
    // Once the sheet has closed over it.
    window.setTimeout(() => {
      listRef.current?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    }, 200);
  }

  return (
    <>
      <Band ground="month" first>
        <div className="site-in pt-10">
          <Title>{copy.hero.title}</Title>
          <div className="mt-8 grid gap-x-16 gap-y-9 wide:mt-12 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
            <FadeUp trigger="mount" delay={0.4}>
              <p className="site-lead max-w-[34rem]">{copy.hero.intro}</p>
              <Link
                href={rulesHref}
                className={cn(
                  "mt-3 inline-flex min-h-11 items-center rounded-lg text-lg font-semibold underline underline-offset-[5px] hover:decoration-2",
                  marketingFocus,
                )}
              >
                {copy.hero.rules}
              </Link>
            </FadeUp>
            <FadeUp trigger="mount" delay={0.5} className="min-w-0">
              <Composer
                copy={copy}
                signedIn={signedIn}
                handle={myHandle}
                loginHref={loginHref}
                guideSlug={guideSlug}
                startOpen={Boolean(guideSlug)}
                onPublished={published}
              />
            </FadeUp>
          </div>
        </div>
      </Band>

      <Band ground="sheet" last>
        <div ref={listRef} className="site-in scroll-mt-28">
          <RiseWords
            text={copy.list.heading}
            className="site-big text-site-sub"
          />
          <div className="mt-8 flex flex-wrap justify-between gap-x-10 gap-y-2 wide:mt-10">
            <div
              role="group"
              aria-label={copy.filters.label}
              className="flex flex-wrap gap-2"
            >
              {FILTERS.map((value) => (
                <Choice
                  key={value}
                  active={filter === value}
                  onClick={() => go({ filter: value })}
                >
                  {copy.filters[value]}
                </Choice>
              ))}
            </div>
            <div
              role="group"
              aria-label={copy.sorts.label}
              className="flex flex-wrap gap-2"
            >
              {SORTS.map((value) => (
                <Choice
                  key={value}
                  active={sort === value}
                  onClick={() => go({ sort: value })}
                >
                  {copy.sorts[value]}
                </Choice>
              ))}
            </div>
          </div>

          {listed.length > 0 ? (
            <ul
              aria-busy={routing}
              className={cn(
                "mt-6 flex flex-col transition-opacity duration-300 wide:mt-10",
                routing && "opacity-50",
              )}
            >
              <AnimatePresence initial={false}>
                {listed.map((card) => (
                  <PostRow key={card.id} card={card} copy={copy} />
                ))}
              </AnimatePresence>
            </ul>
          ) : (
            <p className="site-lead py-16 text-muted-foreground">
              {filter === "all" ? copy.list.empty : copy.list.emptyFiltered}
            </p>
          )}

          {!exhausted && listed.length > 0 ? (
            <button
              type="button"
              onClick={() => void showMore()}
              disabled={loading}
              className={cn(CTA_BASE, CTA_SIZES.lg, CTA_QUIET, "mt-6")}
            >
              {copy.list.more}
            </button>
          ) : null}
        </div>
      </Band>
    </>
  );
}
