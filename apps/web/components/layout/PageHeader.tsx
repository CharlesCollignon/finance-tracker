import type { ReactNode } from "react";
import type { Key } from "@finance/core/i18n/t";
import { BackLink } from "@/components/layout/BackLink";
import { PageTitle } from "@/components/layout/PageTitle";
import { PAGE_WIDTH } from "@/components/layout/PageContainer";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  /**
   * The message key for the heading, not the heading: `loading.tsx` draws
   * this too and cannot await a locale. See `PageTitle`.
   */
  titleKey: Key;
  /** The screen's own controls, at the end of the line. */
  children?: ReactNode;
}

/**
 * The head of a screen behind one of the three pages: the way back to it,
 * the screen's name, and its controls.
 */
export function PageHeader({ titleKey, children }: PageHeaderProps) {
  return (
    <div
      className={cn(
        PAGE_WIDTH,
        "flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-1 pt-2 md:pt-3",
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5 md:gap-3.5">
        <BackLink />
        <h1 className="truncate font-head text-2xl font-semibold leading-tight tracking-tight md:text-[2rem]">
          <PageTitle titleKey={titleKey} />
        </h1>
      </div>
      {children ? (
        <div className="flex min-w-0 flex-wrap items-center gap-2 max-md:w-full">
          {children}
        </div>
      ) : null}
    </div>
  );
}
