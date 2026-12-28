import type { ReactNode } from "react";
import { formatSigned } from "@finance/core/amount-sign";
import { formatSignedPercentOf } from "@finance/core/constants";
import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";

import { SurfaceTabs, WALLET_TABS } from "@/components/layout/SurfaceTabs";
import { usePlanMoney } from "@/components/plan/format";
import { Screen, type HeadFigure } from "@/components/ui/Screen";
import { MASK } from "@/lib/blur-text";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * The frame of Placements' three views, the same for all: the colour of its
 * card on Patrimoine, what it is worth, what that has made, and the views
 * themselves. Going from one to another changes the sheet and nothing over
 * it. Someone who keeps savings alone reads what those hold.
 */
export function PlacementsScreen({
  portfolio,
  savingsTotal = 0,
  children,
}: {
  /** Null while it is read. */
  portfolio: InvestmentPortfolioSummary | null;
  savingsTotal?: number;
  children: ReactNode;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole, shown, hidden } = usePlanMoney();
  const invests =
    portfolio?.columns.some((column) => column.items.length > 0) ?? false;

  let figure: HeadFigure | undefined = { value: null, format: whole };
  if (portfolio && invests) {
    const { totalInvested, totalGainLoss, hasMarketSnapshot } = portfolio;
    figure = {
      value: portfolio.totalMarketValue,
      format: whole,
      line:
        hasMarketSnapshot && totalInvested > 0
          ? t("mix.gainOn", {
              gain: hidden
                ? MASK
                : `${formatSigned(totalGainLoss, whole)} (${formatSignedPercentOf(
                    totalGainLoss / totalInvested,
                    locale,
                  )})`,
              invested: shown(totalInvested),
            })
          : `${shown(totalInvested)} ${t("wallets.investedSuffix")}`,
    };
  } else if (portfolio) {
    figure =
      savingsTotal > 0
        ? { value: savingsTotal, format: whole, line: t("mix.savings") }
        : undefined;
  }

  return (
    <Screen
      title={t("nav.wallets")}
      tone="investments"
      figure={figure}
      under={<SurfaceTabs tabs={WALLET_TABS} />}
    >
      {children}
    </Screen>
  );
}
