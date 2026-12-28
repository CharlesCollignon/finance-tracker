"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_STANDARD } from "@finance/core/motion";
import { Choice, Slabs } from "@/components/marketing/feature/parts";
import {
  dayInFull,
  monthGrid,
  weekdaysFromMonday,
} from "@/components/marketing/kit/dates";
import { useWholeCurrency } from "@/components/marketing/kit/use-whole";
import { landingSampleFor } from "@/components/marketing/landing-sample";
import type { LocalisedLandingCopy } from "@/components/marketing/landing-copy";
import { useLocale } from "@/lib/locale-context";
import { useFormatCurrency } from "@/lib/use-currency";
import { cn } from "@/lib/utils";

type Copy = LocalisedLandingCopy["demos"]["ledger"];

const EASE = [...EASE_STANDARD] as [number, number, number, number];

/** The Journal's three views of one month, to go from one to the other. */
export function LedgerDemo({ copy }: { copy: Copy }) {
  const [view, setView] = useState(0);
  const View = [CalendarView, ListView, CategoryView][view]!;
  return (
    <div className="site-in mt-9">
      <div className="flex flex-wrap gap-2">
        {copy.views.tabs.map((name, index) => (
          <Choice
            key={name}
            active={index === view}
            onClick={() => setView(index)}
          >
            {name}
          </Choice>
        ))}
      </div>
      <div className="mt-8 min-h-[32rem] wide:min-h-[42rem]">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={view}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <View />
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function CalendarView() {
  const locale = useLocale();
  const { year, month, today, ledger, bearingMonth } = landingSampleFor(locale);
  const { column, days } = monthGrid(year, month);
  const { curve } = bearingMonth;

  /** What moved on a day: its rows, or after today what is planned. */
  function moved(day: number): number {
    if (day <= today) {
      return ledger
        .filter((row) => row.day === day)
        .reduce((sum, row) => sum + row.amount, 0);
    }
    const at = curve.findIndex(([each]) => each === day);
    return at < 1 ? 0 : curve[at]![1] - curve[at - 1]![1];
  }

  return (
    <div className="grid grid-cols-7 gap-1 wide:gap-2">
      {weekdaysFromMonday(locale).map((name) => (
        <span
          key={name}
          className="pb-2 text-sm text-muted-foreground wide:text-base"
        >
          {name}
        </span>
      ))}
      {Array.from({ length: days }, (_, index) => {
        const day = index + 1;
        const amount = Math.round(moved(day));
        return (
          <m.div
            key={day}
            style={day === 1 ? { gridColumnStart: column } : undefined}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.012, ease: EASE }}
            className={cn(
              "flex min-h-16 flex-col justify-between rounded-[14px] p-1.5 wide:min-h-23 wide:rounded-3xl wide:px-4.5 wide:py-3.5",
              day === today
                ? "bg-primary text-primary-foreground"
                : day < today
                  ? "bg-card"
                  : "bg-[#1e1713] text-muted-foreground",
            )}
          >
            <span className="text-[0.9375rem] font-semibold wide:text-base">
              {day}
            </span>
            {amount === 0 ? null : (
              <span
                className={cn(
                  "site-amount text-xs font-semibold tracking-tight wide:text-lg wide:tracking-normal",
                  amount > 0 && "text-success",
                )}
              >
                {amount > 0 ? "+" : "−"}
                <Plain value={Math.abs(amount)} />
              </span>
            )}
          </m.div>
        );
      })}
    </div>
  );
}

/** An amount, its sign of currency where there is the room for it. */
function Plain({ value }: { value: number }) {
  const locale = useLocale();
  const euro = useWholeCurrency();
  return (
    <>
      <span className="wide:hidden">
        {new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB").format(
          value,
        )}
      </span>
      <span className="hidden wide:inline">{euro(value)}</span>
    </>
  );
}

function ListView() {
  const locale = useLocale();
  const euro = useFormatCurrency();
  const { ledger, year, month } = landingSampleFor(locale);
  return (
    <ul className="gap-x-16 wide:columns-2">
      {ledger.map((row) => (
        <li
          key={`${row.day}-${row.name}`}
          className="flex min-h-18 break-inside-avoid items-center gap-4 wide:gap-6"
        >
          <span className="w-18 shrink-0 text-base text-muted-foreground wide:w-22 wide:text-lg">
            {dayInFull(`${year}-${month}-${row.day}`, locale)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-medium wide:text-xl">
              {row.name}
            </span>
            <span className="block text-base text-muted-foreground">
              {row.meta}
            </span>
          </span>
          <span
            className={cn(
              "site-amount text-lg font-semibold wide:text-xl",
              row.amount > 0 && "text-success",
            )}
          >
            {row.amount > 0 ? "+" : ""}
            {euro(row.amount)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function CategoryView() {
  const locale = useLocale();
  const euro = useWholeCurrency();
  const { spendByCategory } = landingSampleFor(locale);
  return (
    <div className="[--slab:#6d594d]">
      <Slabs
        rows={spendByCategory.map((row) => ({
          name: row.label,
          share: row.amount,
          said: euro(row.amount),
        }))}
      />
    </div>
  );
}
