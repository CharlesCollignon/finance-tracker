"use client";

import { ALLOCATION_COLORS } from "@finance/core/category-styles";
import type { Key } from "@finance/core/i18n/t";
import {
  allocationSegments,
  type AllocationKind,
  type RecurringRollup,
} from "@finance/core/recurring-rollup";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import { useWhole } from "@/components/pages/parts";
import { useT } from "@/lib/locale-context";
import { cn } from "@/lib/utils";

const LABELS: Record<AllocationKind, Key> = {
  expense: "allocation.expenses",
  savings: "allocation.savings",
  investment: "allocation.investments",
  left: "allocation.remaining",
};

/** Each part of the bar in the allocation's own colour, from one map. */
const COLORS: Record<AllocationKind, string> = {
  expense: ALLOCATION_COLORS.expenses,
  savings: ALLOCATION_COLORS.savings,
  investment: ALLOCATION_COLORS.investments,
  left: ALLOCATION_COLORS.remaining,
};

/**
 * What a month of charges leaves, over the bar of where its income goes: at
 * the head of « Demain »'s sheet and of Récurrents.
 */
export function LeftEachMonth({
  rollup,
  className,
}: {
  rollup: RecurringRollup;
  className?: string;
}) {
  const t = useT();
  const whole = useWhole();
  const segments = allocationSegments(rollup);

  return (
    <section className={cn("flex flex-col gap-4", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-lg font-semibold">{t("charges.leftEachMonth")}</h2>
        {rollup.income > 0 ? (
          <PrivateAmount className="font-serif text-[2.625rem] font-semibold leading-none tracking-[-0.02em]">
            {whole(rollup.left)}
          </PrivateAmount>
        ) : (
          // Not a figure: with no income recorded, what is left would only
          // be the outgoings with a minus sign.
          <p className="text-sm text-muted-foreground">
            {t("charges.noIncomeYet")}
          </p>
        )}
      </div>
      {segments.length > 0 ? (
        <>
          {/* Hidden from screen readers: the legend says the same in words.
              Grown by share rather than sized in percent, so the gaps come
              out of the bar instead of overflowing it. */}
          <div
            aria-hidden
            className="flex h-15 w-full gap-[3px] overflow-hidden rounded-[1.125rem]"
          >
            {segments.map((segment) => (
              <span
                key={segment.kind}
                className="min-w-1"
                style={{
                  flex: `${segment.share} 1 0%`,
                  backgroundColor: COLORS[segment.kind],
                }}
              />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {segments.map((segment) => (
              <li key={segment.kind} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 rounded-[4px]"
                  style={{ backgroundColor: COLORS[segment.kind] }}
                />
                <span className="text-muted-foreground">
                  {t(LABELS[segment.kind])}
                </span>
                <PrivateAmount className="font-medium">
                  {whole(segment.amount)}
                </PrivateAmount>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
