"use client";

import { useT } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

/**
 * How many things wait on a page. A count and not a dot: « something needs
 * you » is a nudge, « three things do » is information, and the difference
 * decides whether it is worth the trip.
 */
export function NavCount({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  const t = useT();
  if (count <= 0) {
    return null;
  }
  return (
    <span
      aria-label={t("nav.waiting", { count })}
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold leading-none tabular-nums",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
