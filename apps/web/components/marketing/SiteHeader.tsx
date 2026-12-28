"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import { DURATION, EASE_STANDARD } from "@finance/core/motion";
import { Orb } from "@/components/brand/Orb";
import { ABOUT_HREF } from "@/components/marketing/about-copy";
import {
  CTA_BASE,
  CTA_QUIET,
  CTA_SIZES,
  CTA_SOLID,
} from "@/components/marketing/cta-classes";
import { DOWNLOAD_HREF } from "@/components/marketing/download-copy";
import { FEATURES_BASE } from "@/components/marketing/feature-slugs";
import { FAMILIES, type Ground } from "@/components/marketing/kit/grounds";
import { useGroundUnder } from "@/components/marketing/kit/use-ground";
import {
  featureHref,
  landingCopyFor,
  type LocalisedLandingCopy,
} from "@/components/marketing/landing-copy";
import { LocaleToggle } from "@/components/marketing/LocaleToggle";
import { marketingFocus } from "@/components/marketing/marketing-focus";
import { NOUVEAUTES_HREF } from "@/components/marketing/nouveautes-copy";
import { BLOG_HREF } from "@/lib/guide-list";
import { useLocale } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const EASE = [...EASE_STANDARD] as [number, number, number, number];

const SITE_LINKS = [
  { href: DOWNLOAD_HREF, key: "download" },
  { href: NOUVEAUTES_HREF, key: "nouveautes" },
  { href: BLOG_HREF, key: "blog" },
  { href: ABOUT_HREF, key: "about" },
] as const;

// A phone 360 wide holds the mark, the menu and the way in on one line.
const link = cn(
  CTA_BASE,
  CTA_SIZES.md,
  "max-[399px]:px-3 max-[399px]:text-[0.9375rem]",
);

/**
 * The site's header: it has no colour of its own and takes that of the band
 * passing under it, so it is never a bar over the page but the top of what is
 * being read. « L'application » (« Menu », where the window has no room for
 * the links) deals the app's pages as four cards, in the colours they have in
 * the app: the three pages, and what serves on all of them.
 */
export function SiteHeader({ isLoggedIn }: { isLoggedIn: boolean }) {
  const { nav, cta, pages } = landingCopyFor(useLocale());
  const pathname = usePathname();
  const ground = useGroundUnder(pathname);
  const shell = useRef<HTMLElement>(null);

  // Open for one path at a time, so navigating from inside it closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const toggle = () => setOpenFor(open ? null : pathname);
  const close = () => setOpenFor(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenFor(null);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!shell.current?.contains(event.target as Node)) setOpenFor(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header
      ref={shell}
      className={cn(
        `site-top ground-${ground} sticky top-0 z-50 transition-colors duration-500`,
      )}
    >
      <div className="site-in flex h-(--site-top) items-center justify-between gap-2 wide:gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            aria-label="Pluclair"
            className={cn(
              "flex h-12 items-center gap-2.5 rounded-full font-logo text-[1.4375rem] leading-none wide:text-[1.6875rem]",
              marketingFocus,
            )}
          >
            <Orb size="36px" tone="mark" className="shrink-0" />
            <span aria-hidden className="max-[339px]:hidden">
              Pluclair
            </span>
          </Link>
          <nav aria-label={nav.site} className="hidden items-center bar:flex">
            <button
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={toggle}
              className={cn(
                link,
                open || pathname.startsWith(`${FEATURES_BASE}/`)
                  ? "bg-secondary"
                  : "hover:bg-secondary",
              )}
            >
              {nav.app}
            </button>
            {SITE_LINKS.map(({ href, key }) => {
              const here = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={here ? "page" : undefined}
                  onClick={close}
                  className={cn(
                    link,
                    here ? "bg-secondary" : "hover:bg-secondary",
                  )}
                >
                  {nav[key]}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 max-[399px]:gap-1.5">
          <LocaleToggle
            short
            className={cn(link, "hidden hover:bg-secondary bar:inline-flex")}
          />
          {isLoggedIn ? null : (
            <Link
              href="/login"
              prefetch={false}
              className={cn(link, CTA_QUIET, "hidden bar:inline-flex")}
            >
              {cta.signIn}
            </Link>
          )}
          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={toggle}
            className={cn(link, CTA_QUIET, "bar:hidden")}
          >
            {open ? nav.close : nav.menu}
          </button>
          <Link
            href={isLoggedIn ? "/bearing" : "/signup"}
            prefetch={isLoggedIn ? undefined : false}
            className={cn(link, CTA_SOLID)}
          >
            {isLoggedIn ? cta.openShort : cta.getStarted}
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <Menu
            key="menu"
            nav={nav}
            pages={pages}
            signIn={isLoggedIn ? null : cta.signIn}
            pathname={pathname}
            onNavigate={close}
          />
        ) : null}
      </AnimatePresence>
    </header>
  );
}

/** Dealt one after another, each coming up from under the one before. */
const deal = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.05 } },
};
const card = {
  hidden: { opacity: 0, y: 28 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE } },
};

const menuLink = cn(
  "flex min-h-11 items-center rounded-lg text-lg font-semibold underline-offset-[5px] hover:underline wide:text-[1.1875rem]",
  marketingFocus,
);

function Menu({
  nav,
  pages,
  signIn,
  pathname,
  onNavigate,
}: {
  nav: LocalisedLandingCopy["nav"];
  pages: LocalisedLandingCopy["pages"];
  signIn: string | null;
  pathname: string;
  onNavigate: () => void;
}) {
  const titleOf = (id: string) => pages.find((page) => page.id === id)!.title;
  // On the dark ground a dark card would not show: it takes the step up.
  const face = (ground: Ground) =>
    ground === "sheet" ? "ground-sheet bg-secondary" : `ground-${ground}`;

  return (
    <m.div
      id="site-menu"
      className="absolute inset-x-0 top-(--site-top) h-[calc(100dvh-var(--site-top))]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.hover / 1000 }}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={nav.close}
        onClick={onNavigate}
        className="absolute inset-0 cursor-default bg-[#171210]/90"
      />
      <div
        data-lenis-prevent
        className="pointer-events-none relative max-h-full overflow-y-auto overscroll-contain py-3"
      >
        <m.nav
          aria-label={nav.appPages}
          className="site-in pointer-events-auto grid gap-2 sm:grid-cols-2 bar:grid-cols-4"
          variants={deal}
          initial="hidden"
          animate="shown"
        >
          {FAMILIES.map((family) => (
            <m.div
              key={family.id}
              variants={card}
              className={cn(
                face(family.ground),
                "rounded-[28px] px-5 pb-2.5 pt-4 bar:rounded-[34px] bar:px-7 bar:pb-5 bar:pt-6",
              )}
            >
              <p className="site-big text-[2.875rem] bar:text-[3.75rem]">
                {nav.families[family.id].title}
              </p>
              <p className="mb-3.5 mt-1.5 hidden min-h-[2.9rem] text-[1.0625rem] leading-snug bar:block">
                {nav.families[family.id].say}
              </p>
              <ul className="flex flex-wrap gap-x-5 bar:block">
                {family.pages.map((id) => (
                  <li key={id}>
                    <Link
                      href={featureHref(id)}
                      onClick={onNavigate}
                      aria-current={
                        pathname === featureHref(id) ? "page" : undefined
                      }
                      className={cn(menuLink, "aria-[current=page]:underline")}
                    >
                      {titleOf(id)}
                    </Link>
                  </li>
                ))}
              </ul>
            </m.div>
          ))}
          <m.div
            variants={card}
            className="ground-sheet flex flex-wrap gap-x-5 rounded-[28px] px-5 py-2.5 sm:col-span-2 bar:hidden"
          >
            {SITE_LINKS.map(({ href, key }) => (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                className={menuLink}
              >
                {nav[key]}
              </Link>
            ))}
            {signIn ? (
              <Link
                href="/login"
                prefetch={false}
                onClick={onNavigate}
                className={menuLink}
              >
                {signIn}
              </Link>
            ) : null}
            <LocaleToggle className={menuLink} />
          </m.div>
        </m.nav>
      </div>
    </m.div>
  );
}
