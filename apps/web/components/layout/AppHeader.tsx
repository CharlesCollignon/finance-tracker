"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { AppMenu } from "@/components/layout/AppMenu";
import { NavCount } from "@/components/layout/NavCount";
import { OwnerSwitch } from "@/components/layout/OwnerSwitch";
import { useQuickAdd } from "@/components/layout/QuickAddProvider";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import { PAGES, pageOf } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/**
 * The band at the top of every screen: the orb, which is the menu; from `md`
 * the three pages by name; and the two things done from anywhere, looking
 * for something and adding something. On a phone the pages and the add are
 * the dock's.
 *
 * It has the page's own ground and no edge, so it reads as the top of the
 * page rather than as a bar on it, and stays there as the page scrolls.
 */
export function AppHeader({
  displayName,
  nouveautes,
  waiting,
}: {
  displayName: string;
  /** « Nouveautés » not seen yet, for the menu's dot. */
  nouveautes: number;
  /** What waits on « Mois ». */
  waiting: number;
}) {
  const t = useT();
  const here = pageOf(usePathname());
  const quickAdd = useQuickAdd();

  return (
    <header className="sticky top-0 z-40 shrink-0 bg-background pt-safe">
      <div className="relative flex h-[var(--shell-header-height)] items-center justify-between gap-3 px-4 md:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          <AppMenu displayName={displayName} nouveautes={nouveautes} />
          <nav
            aria-label={t("nav.main")}
            className="hidden items-center gap-1 md:flex"
          >
            {PAGES.map((page) => {
              const active = here === page;
              return (
                <Link
                  key={page.href}
                  href={page.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-12 items-center gap-2 rounded-full px-4 text-base font-semibold lg:px-6 lg:text-[1.1875rem]",
                    "transition-colors duration-hover",
                    active
                      ? "bg-foreground text-background"
                      : "hover:bg-secondary",
                    FOCUS,
                  )}
                >
                  {t(page.labelKey)}
                  {page.name === "month" ? (
                    <NavCount
                      count={waiting}
                      className={
                        active
                          ? "bg-background text-foreground"
                          : "bg-foreground text-background"
                      }
                    />
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <OwnerSwitch />
          {quickAdd ? (
            <>
              <button
                type="button"
                onClick={quickAdd.openPalette}
                aria-label={t("mix.search")}
                title={t("mix.search")}
                className={cn(
                  "flex h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-secondary px-3 text-base font-semibold xl:px-5",
                  "transition-opacity duration-hover hover:opacity-80",
                  FOCUS,
                )}
              >
                <MagnifyingGlass size={ICON.lg} weight="bold" />
                <span className="hidden xl:inline">{t("mix.search")}</span>
              </button>
              <button
                type="button"
                onClick={() => quickAdd.open()}
                aria-label={t("add.open")}
                title={t("add.open")}
                className={cn(
                  "hidden h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-3 text-base font-semibold text-primary-foreground md:flex xl:px-5",
                  "transition-colors duration-hover hover:bg-primary-hover",
                  FOCUS,
                )}
              >
                <Plus size={ICON.lg} weight="bold" />
                <span className="hidden xl:inline">{t("ledger.add")}</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
