"use client";

import Link from "next/link";
import { useCallback, type CSSProperties, type ReactNode } from "react";
import { PencilSimple, Trash } from "@phosphor-icons/react";
import { AnimatedAmount } from "@/components/finance/AnimatedAmount";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";
import { useFormatCurrency } from "@/lib/use-currency";
import { usePrivacy } from "@/lib/use-privacy";
import { cn } from "@/lib/utils";

/**
 * What the three pages are made of. Each is written against the tokens
 * alone, so it reads right on whichever ground it is put on; the phone's
 * twins are in `apps/mobile/src/components/pages/parts.tsx`.
 */

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Whole units, as the three pages say their big figures. */
export function useWhole(): (value: number) => string {
  const format = useFormatCurrency();
  return useCallback((value: number) => format(Math.round(value)), [format]);
}

/* ------------------------------------------------------------ the figure */

/** How wide one character of the condensed face is, in ems, on average. */
const GLYPH = 0.45;

/**
 * The page's one figure, as large as its column lets it be whatever its
 * length, and a press away from being hidden. `reading` takes its place
 * while a day or a year is being read off the line under it.
 */
export function PageFigure({
  value,
  reading = null,
  negative = false,
}: {
  value: number;
  reading?: number | null;
  /** Below zero where that is a fault: an overdrawn account. */
  negative?: boolean;
}) {
  const t = useT();
  const whole = useWhole();
  const privacy = usePrivacy();
  // Sized on the figure at rest, so reading along the line does not make it
  // grow and shrink under the pointer.
  const ems = Math.max(4, whole(value).length) * GLYPH;

  return (
    <div className="@container">
      <button
        type="button"
        onClick={privacy.toggle}
        title={
          privacy.hidden ? t("common.showAmounts") : t("common.hideAmounts")
        }
        style={
          { "--figure-fit": `${(98 / ems).toFixed(2)}cqw` } as CSSProperties
        }
        className={cn(
          "page-figure -ml-[0.03em] block max-w-full cursor-pointer whitespace-nowrap rounded-control text-left font-serif font-semibold tracking-[-0.025em]",
          // The leading after the size: a size resets it.
          "text-[length:min(var(--figure-fit),clamp(4.75rem,22cqw,11.5rem))] leading-[0.95]",
          negative && "text-destructive",
          FOCUS,
        )}
      >
        {reading === null ? (
          <AnimatedAmount value={value} format={whole} />
        ) : (
          <PrivateAmount>{whole(reading)}</PrivateAmount>
        )}
      </button>
    </div>
  );
}

/** The line under the figure: what it is, or what is being read. */
export function PageLine({ children }: { children: ReactNode }) {
  return (
    <p
      aria-live="polite"
      className="min-h-[1.4em] text-lg font-medium leading-snug md:text-[1.375rem]"
    >
      {children}
    </p>
  );
}

/** A small fact beside the figure. Not a button: nothing to press. */
export function Fact({
  children,
  tone,
}: {
  children: ReactNode;
  tone?: "in" | "out" | "wrong";
}) {
  return (
    <span
      className={cn(
        "inline-flex min-h-9 items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-sm font-medium",
        tone === "wrong" && "text-destructive",
      )}
    >
      {tone === "in" || tone === "out" ? (
        <span
          aria-hidden
          className={cn(
            "size-2 shrink-0 rounded-full",
            tone === "in" ? "bg-success" : "bg-destructive",
          )}
        />
      ) : null}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------- the frame */

/**
 * Mois and Demain: the face at the left with its line, the sheet at the
 * right, and under the face the detail. The page scrolls the left side; the
 * sheet stays in the window and scrolls on its own, so the list is always
 * beside whatever is being read. Under `lg` they follow one another, as on
 * the phone: the face, the sheet, the detail in the same dark.
 */
export function PageColumns({
  face,
  sheet,
  detail,
}: {
  face: ReactNode;
  sheet: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <div className="fade-in grid min-w-0 flex-1 grid-cols-1 grid-rows-[auto_auto_1fr] lg:grid-cols-[minmax(0,1fr)_clamp(25rem,40%,38.75rem)] lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:pr-6">
      <section
        className={cn(
          "flex min-w-0 flex-col px-4 pb-6 pt-1 md:px-6 lg:pb-8 lg:pl-10 lg:pr-0",
          // Short of the window by the head of the detail, which says there
          // is more below without a word about scrolling.
          detail
            ? "lg:min-h-[calc(100dvh-var(--shell-header-height)-4.5rem)]"
            : "lg:min-h-[calc(100dvh-var(--shell-header-height))]",
        )}
      >
        {face}
      </section>
      <section
        className={cn(
          "ground-sheet min-w-0 rounded-t-shell px-4 pb-8 pt-6 md:px-7",
          "lg:sticky lg:top-[var(--shell-header-height)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100dvh-var(--shell-header-height))] lg:self-start lg:overflow-y-auto lg:overscroll-contain",
        )}
      >
        {sheet}
      </section>
      {detail ? (
        <section
          id="detail"
          className="ground-sheet min-w-0 scroll-mt-[var(--shell-header-height)] px-4 pb-10 pt-2 md:px-7 lg:ml-4 lg:rounded-t-shell lg:pt-6"
        >
          {detail}
        </section>
      ) : (
        <div className="ground-sheet lg:hidden" />
      )}
    </div>
  );
}

/* -------------------------------------------------------------- the sheet */

/** The one thing a sheet asks for, as wide as it is. */
export const PAGE_ACTION = cn(
  "flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 rounded-[1.375rem] bg-primary px-5 text-left text-lg font-semibold text-primary-foreground",
  "transition-colors duration-hover hover:bg-primary-hover focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  FOCUS,
);

export const PAGE_CHIP = cn(
  "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-secondary px-4 text-[0.9375rem] font-semibold text-secondary-foreground",
  "transition-opacity duration-hover hover:opacity-80",
  FOCUS,
);

/** The ways on from a page: a row of pills that wraps. */
export function PageLinks({
  links,
  className,
}: {
  links: readonly { href: string; label: string; className?: string }[];
  className?: string;
}) {
  return (
    <nav className={cn("flex flex-wrap gap-2", className)}>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(PAGE_CHIP, link.className)}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function SheetHeading({
  children,
  amount,
}: {
  children: ReactNode;
  amount?: string | null;
}) {
  return (
    <h2 className="flex items-baseline justify-between gap-4 pb-1.5 pt-6 text-sm font-medium text-muted-foreground">
      <span className="min-w-0 truncate">{children}</span>
      {amount ? <PrivateAmount>{amount}</PrivateAmount> : null}
    </h2>
  );
}

/**
 * A row of a sheet: what it is, its amount, and under the pointer or the
 * keyboard's focus the two things that can be done to it. Pressing the row
 * itself opens it, which is all a finger needs.
 */
export function SheetRow({
  icon,
  name,
  detail,
  amount,
  amountClass,
  mark,
  faint = false,
  label,
  onOpen,
  onEdit,
  onRemove,
}: {
  icon?: ReactNode;
  name: string;
  detail?: ReactNode;
  amount: string;
  amountClass?: string;
  /** Small signs beside the name: a split, a receipt. */
  mark?: ReactNode;
  faint?: boolean;
  /** What pressing the row does, for a screen reader. */
  label: string;
  onOpen: () => void;
  onEdit?: () => void;
  onRemove?: () => void;
}) {
  const t = useT();
  return (
    <li className="group/row relative -mx-2.5 flex items-center rounded-control transition-colors duration-hover focus-within:bg-secondary/60 hover:bg-secondary/60">
      <button
        type="button"
        onClick={onOpen}
        aria-label={label}
        className={cn(
          "flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-control px-2.5 py-2 text-left",
          FOCUS,
        )}
      >
        {icon}
        <span className={cn("min-w-0 flex-1", faint && "opacity-75")}>
          <span className="flex items-center gap-1.5">
            <span className="min-w-0 truncate text-[1.0625rem] font-medium leading-snug">
              {name}
            </span>
            {mark}
          </span>
          {detail ? (
            <span className="block truncate text-sm text-muted-foreground">
              {detail}
            </span>
          ) : null}
        </span>
        <PrivateAmount
          className={cn(
            "shrink-0 text-[1.0625rem] font-medium",
            faint && "text-muted-foreground",
            amountClass,
          )}
        >
          {amount}
        </PrivateAmount>
      </button>
      {onEdit || onRemove ? (
        <span className="hidden shrink-0 items-center gap-1 pr-1.5 group-focus-within/row:flex group-hover/row:flex max-md:!hidden">
          {onEdit ? (
            <button
              type="button"
              onClick={onEdit}
              title={t("mix.edit")}
              aria-label={`${t("mix.edit")}, ${name}`}
              className={cn(
                "flex size-10 items-center justify-center rounded-full bg-secondary transition-opacity duration-hover hover:opacity-80",
                FOCUS,
              )}
            >
              <PencilSimple size={ICON.md} weight="bold" />
            </button>
          ) : null}
          {onRemove ? (
            <button
              type="button"
              onClick={onRemove}
              title={t("mix.remove")}
              aria-label={`${t("mix.remove")}, ${name}`}
              className={cn(
                "flex size-10 items-center justify-center rounded-full bg-secondary text-destructive transition-opacity duration-hover hover:opacity-80",
                FOCUS,
              )}
            >
              <Trash size={ICON.md} weight="bold" />
            </button>
          ) : null}
        </span>
      ) : null}
    </li>
  );
}
