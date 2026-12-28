"use client";

import { useFormatCurrency } from "@/lib/use-currency";
import { useT } from "@/lib/locale-context";
import { PrivateAmount } from "@/components/layout/PrivateAmount";
import type { CategoryBreakdown } from "@finance/core/types/database";

interface SpendStripProps {
  rows: CategoryBreakdown[];
  total: number;
  /** How many categories get their own band before the rest are pooled. */
  bands?: number;
}

/**
 * Where the month went: one bar a category, filled against the largest, the
 * name and the amount on it. The length is the comparison, so no colour has
 * to be matched to a legend. Past the first few the rest are pooled.
 */
export function SpendStrip({ rows, total, bands = 7 }: SpendStripProps) {
  const formatMoney = useFormatCurrency();
  const t = useT();

  if (total <= 0 || rows.length === 0) {
    return null;
  }

  const sorted = [...rows].sort((a, b) => b.total - a.total);
  const head = sorted.slice(0, bands);
  const rest = sorted.slice(bands);
  const restTotal = rest.reduce((sum, row) => sum + row.total, 0);

  const segments = [
    ...head.map((row) => ({
      key: row.categoryId,
      name: row.name,
      amount: row.total,
    })),
    ...(restTotal > 0
      ? [
          {
            key: "rest",
            name: t("spendStrip.more", { count: rest.length }),
            amount: restTotal,
          },
        ]
      : []),
  ];

  const largest = Math.max(...segments.map((segment) => segment.amount));

  return (
    <ul
      aria-label={t("spendStrip.label", { count: segments.length })}
      className="flex flex-col gap-2"
    >
      {segments.map((segment) => (
        <li
          key={segment.key}
          className="relative flex min-h-14 items-center justify-between gap-4 overflow-hidden rounded-card bg-card px-5"
        >
          <span
            aria-hidden
            className="privacy-share absolute inset-y-0 left-0 rounded-card bg-[color-mix(in_srgb,var(--primary)_30%,transparent)]"
            style={{ width: `${(segment.amount / largest) * 100}%` }}
          />
          <span className="relative min-w-0 truncate font-semibold">
            {segment.name}
          </span>
          <PrivateAmount className="relative shrink-0 font-serif text-[1.625rem] font-semibold leading-none">
            {formatMoney(segment.amount)}
          </PrivateAmount>
        </li>
      ))}
    </ul>
  );
}
