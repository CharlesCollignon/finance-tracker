"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "@phosphor-icons/react";
import { NavCount } from "@/components/layout/NavCount";
import { useQuickAdd } from "@/components/layout/QuickAddProvider";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import { PAGES, pageOf } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/**
 * The phone's bar, the app's own dock: the three pages by name and the
 * « + ». Opaque and in the dark whatever page is over it, because the sheets
 * of all three end in it.
 */
export function Dock({ waiting }: { waiting: number }) {
  const t = useT();
  const here = pageOf(usePathname());
  const quickAdd = useQuickAdd();

  return (
    <div className="ground-sheet fixed inset-x-0 bottom-0 z-50 pb-[env(safe-area-inset-bottom,0px)] md:hidden">
      <div className="mx-auto flex h-[var(--shell-dock-height)] max-w-lg items-center justify-between gap-3 px-5">
        <nav
          aria-label={t("nav.main")}
          className="flex min-w-0 items-center gap-4 min-[380px]:gap-5"
        >
          {PAGES.map((page) => {
            const active = here === page;
            return (
              <Link
                key={page.href}
                href={page.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-12 items-center text-[1.0625rem] font-semibold transition-colors duration-hover min-[380px]:text-lg",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {t(page.labelKey)}
                {page.name === "month" ? (
                  <NavCount
                    count={waiting}
                    className="absolute -right-3 top-0 h-4 min-w-4 bg-primary px-1 text-[0.625rem] text-primary-foreground"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>
        {quickAdd ? (
          <button
            type="button"
            aria-label={t("add.open")}
            onClick={() => quickAdd.open()}
            className={cn(
              "flex size-[3.75rem] shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground",
              "transition-transform duration-hover active:scale-95",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            )}
          >
            <Plus size={ICON.hero} weight="bold" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
