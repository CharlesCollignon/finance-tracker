"use client";

import { useEffect, useEffectEvent, useRef, type ReactNode } from "react";
import { X } from "@phosphor-icons/react";
import { useFadePresence } from "@/components/motion/use-fade-presence";
import { cn } from "@/lib/utils";
import { ICON } from "@/lib/icon-scale";
import { useT } from "@/lib/locale-context";

interface MobileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  /** Room for two columns, for a sheet that puts a list beside a list. */
  wide?: boolean;
  /** The ground it stands on, when it is not the dark one of the app. */
  ground?: "ground-month";
  children: ReactNode;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

export function MobileSheet({
  open,
  onOpenChange,
  title,
  wide = false,
  ground,
  children,
}: MobileSheetProps) {
  const t = useT();
  const dialogRef = useRef<HTMLDivElement>(null);
  const { mounted, leaving } = useFadePresence(open);

  // Callers pass `onOpenChange` inline, a new function on every render. The
  // effect below used to depend on it, so any render of the page behind the
  // sheet ran its cleanup, which put focus back behind the sheet, and then its
  // body, which moved focus to the close button. A native <select> closes
  // when it loses focus, which is how a category could not be changed while
  // editing a transaction. Read through an effect event, the callback is the
  // current one when Escape is pressed and never re-runs the effect.
  const requestClose = useEffectEvent(() => onOpenChange(false));

  useEffect(() => {
    if (!open) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;

    // Move focus into the sheet.
    const firstFocusable =
      dialog?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    firstFocusable?.focus();

    // Lock body scroll while open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        requestClose();
        return;
      }

      if (event.key !== "Tab" || !dialog) {
        return;
      }

      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      className={cn(
        // Above the phone's bottom bar, which is also fixed and was also
        // z-50: same layer, later in the document, so the nav painted over
        // the bottom of every sheet on a phone. Toasts stay above both.
        "fixed inset-0 z-[60] flex justify-center",
        "items-end",
        // In and out the way everything arrives and leaves: a fade.
        leaving ? "fade-out pointer-events-none" : "fade-in",
      )}
    >
      <button
        type="button"
        aria-label={t("common.close")}
        tabIndex={-1}
        className="absolute inset-0 bg-[#171210]/70"
        onClick={() => onOpenChange(false)}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-sheet-title"
        className={cn(
          "relative z-10 w-full overflow-y-auto",
          ground ?? "ground-sheet ground-raised",
          "max-h-[90dvh] max-w-lg",
          // Sheets that list rows to read need more than a phone's width once
          // there is a desktop to spend: a bank description is long, and the
          // whole job here is deciding what it is.
          wide ? "md:max-w-4xl" : "md:max-w-[37.5rem]",
          "rounded-t-shell",
        )}
      >
        <header
          className={cn(
            "flex min-h-12 items-center justify-between",
            "px-4 pt-4 text-foreground md:px-5",
          )}
        >
          <h2 id="mobile-sheet-title" className="text-lg font-semibold">
            {title}
          </h2>
          <button
            type="button"
            aria-label={t("common.closeSheet")}
            className="flex h-11 w-11 items-center justify-center"
            onClick={() => onOpenChange(false)}
          >
            <X size={ICON.xl} />
          </button>
        </header>
        <div className="p-4 md:p-5">{children}</div>
      </div>
    </div>
  );
}
