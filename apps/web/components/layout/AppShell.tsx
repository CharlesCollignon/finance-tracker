"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AppHeader } from "@/components/layout/AppHeader";
import { Dock } from "@/components/layout/Dock";
import { StatementDropTarget } from "@/components/finance/statements/StatementDropTarget";
import { PageEnter } from "@/components/motion/PageEnter";
import {
  SpaceProvider,
  type SpaceView,
} from "@/components/layout/SpaceContext";
import { NO_BADGES, waitingOnMonth, type NavBadges } from "@/lib/nav-badges";
import { pageAt, type PageName } from "@/lib/navigation";
import { cn } from "@/lib/utils";

/** The ground each page stands on; every other screen is on the dark. */
const GROUND: Record<PageName, string> = {
  month: "ground-month",
  wealth: "ground-wealth",
  ahead: "ground-ahead",
};

interface AppShellProps {
  children: ReactNode;
  displayName: string;
  /** What is waiting on « Mois », for its count. */
  badges?: NavBadges;
  /** The shared space this person is in, and whether it is on screen. */
  space?: SpaceView | null;
  /** « Nouveautés » this person has not seen yet, for the menu. */
  nouveautes?: number;
  /** A line above every page: the demo's. */
  banner?: ReactNode;
}

/**
 * What every screen stands in: the band at the top, the page, and on a phone
 * the dock. The three pages each have a ground of their own, which the shell
 * lays under all of it, so the band is the page's and not a bar over it.
 */
export function AppShell({
  children,
  displayName,
  badges = NO_BADGES,
  space = null,
  nouveautes = 0,
  banner = null,
}: AppShellProps) {
  const page = pageAt(usePathname());
  const waiting = waitingOnMonth(badges);

  return (
    <SpaceProvider space={space}>
      <div
        className={cn(
          "app-shell flex min-h-dvh flex-col",
          "pb-[calc(var(--shell-dock-height)+env(safe-area-inset-bottom,0px))] md:pb-0",
          page ? GROUND[page.name] : "ground-sheet",
        )}
      >
        <AppHeader
          displayName={displayName}
          nouveautes={nouveautes}
          waiting={waiting}
        />
        {banner}
        {/* `min-w-0`: a flex item cannot otherwise shrink below its widest
            child, and one wide table would widen every card on the page. */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          <PageEnter>{children}</PageEnter>
        </main>
        <Dock waiting={waiting} />
        {/* A bank's file dropped anywhere opens the import with it. */}
        <StatementDropTarget />
      </div>
    </SpaceProvider>
  );
}
