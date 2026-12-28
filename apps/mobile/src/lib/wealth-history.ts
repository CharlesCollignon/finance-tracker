import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";
import type { WealthPoint } from "@finance/core/wealth-history";
import type { PropertyRead } from "@finance/data/properties";
import type { SavingsAccountRead } from "@finance/data/savings-accounts";
import * as history from "@finance/data/wealth-history";

import { supabase } from "@/lib/supabase";

/** The wealth's past, month by month: the web's own read, with this client. */
export function readWealthHistory(
  userId: string,
  from: {
    today: string;
    portfolio: InvestmentPortfolioSummary | null;
    savings: readonly SavingsAccountRead[];
    homes: readonly PropertyRead[];
  },
): Promise<WealthPoint[]> {
  return history.readWealthHistory(supabase, userId, from);
}
