"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { parseMonthParams, todayIsoLocal } from "@finance/core/constants";
import { MonthPicker } from "@/components/layout/MonthPicker";
import { useQuickAdd } from "@/components/layout/QuickAddProvider";
import { PAGE_CHIP } from "@/components/pages/parts";
import { LEDGER_TABS, SurfaceTabs } from "@/components/layout/SurfaceTabs";
import { useT } from "@/lib/locale-context";

/**
 * The Journal's controls, on its title's line and drawn once by the views'
 * layout: the month, because it is what everything below is about, then the
 * three views, which stay where they are on the one that has no month.
 *
 * In the layout rather than in each view, so that switching views leaves it
 * where it is while the view under it loads. What differs between the views
 * is read from the address, as the month picker already reads its month.
 */
export function LedgerToolbar() {
  const t = useT();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const quickAdd = useQuickAdd();

  const dated = pathname === "/transactions" || pathname === "/calendar";
  const { year, month } = parseMonthParams(
    searchParams.get("y") ?? undefined,
    searchParams.get("m") ?? undefined,
  );
  // The band's own Add is for today. Reading another month, there is one
  // here too, which lands the entry in the month on screen.
  const firstDay = `${year}-${String(month).padStart(2, "0")}-01`;
  const elsewhere = !todayIsoLocal().startsWith(firstDay.slice(0, 7));

  return (
    <>
      {dated ? <MonthPicker basePath={pathname} /> : null}
      {pathname === "/transactions" && elsewhere ? (
        <button
          type="button"
          onClick={() => quickAdd?.open({ date: firstDay })}
          className={PAGE_CHIP}
        >
          {t("ledger.addTransaction")}
        </button>
      ) : null}
      <SurfaceTabs
        tabs={LEDGER_TABS}
        className="min-w-0 max-w-full max-md:order-first max-md:w-full"
      />
    </>
  );
}
