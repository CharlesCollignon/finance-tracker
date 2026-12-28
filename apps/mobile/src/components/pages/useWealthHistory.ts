import { useEffect, useState } from "react";
import { todayIsoLocal } from "@finance/core/constants";
import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";
import type { WealthPoint } from "@finance/core/wealth-history";
import type { PropertyRead } from "@finance/data/properties";
import type { SavingsAccountRead } from "@finance/data/savings-accounts";

import { readWealthHistory } from "@/lib/wealth-history";

const NONE: WealthPoint[] = [];

/**
 * The wealth's past, read once the page has its figures and again whenever
 * they change: it is worked back from them, and ends on them. The line drawn
 * before stays until the next one is in, and one that cannot be read is
 * simply not drawn.
 */
export function useWealthHistory({
  ownerId,
  portfolio,
  savings,
  homes,
}: {
  /** Null until every figure it starts from is in. */
  ownerId: string | null;
  portfolio: InvestmentPortfolioSummary | null;
  savings: readonly SavingsAccountRead[] | null;
  homes: readonly PropertyRead[] | null;
}): WealthPoint[] {
  const [read, setRead] = useState<{
    ownerId: string;
    points: WealthPoint[];
  } | null>(null);

  useEffect(() => {
    if (!ownerId) {
      return;
    }
    let current = true;
    readWealthHistory(ownerId, {
      today: todayIsoLocal(),
      portfolio,
      savings: savings ?? [],
      homes: homes ?? [],
    })
      .catch(() => NONE)
      .then((points) => {
        if (current) {
          setRead({ ownerId, points });
        }
      });
    return () => {
      current = false;
    };
  }, [ownerId, portfolio, savings, homes]);

  // Someone else's, or the space's, is not this one's to show meanwhile.
  return read?.ownerId === ownerId ? read.points : NONE;
}
