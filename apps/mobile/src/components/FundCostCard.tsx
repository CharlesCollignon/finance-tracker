import { useMemo } from "react";
import { View } from "react-native";

import {
  buildFundCosts,
  costOverYears,
  formatCharge,
  savingAtCheapest,
} from "@finance/core/fund-costs";
import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";

import { PageRow } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT, useLocale } from "@/providers/LocaleProvider";
import { TYPE } from "@/theme/tokens";

/** Long enough to make the drag visible, short enough to stay believable. */
const HORIZON_YEARS = 10;

const SHEET = PHONE_PALETTE.sheet;

/**
 * What the accounts cost to hold.
 *
 * Fund charges are the largest controllable cost in a long-term portfolio and
 * the only one that never appears anywhere — they come out of the fund's value
 * continuously. 0.38% sounds like nothing; €76 a year does not.
 *
 * Any comparison is against the cheapest fund the user already holds, so the
 * app never asserts what a fair charge is. A savings account costs nothing,
 * and says so beside them.
 */
export function FundCostCard({
  portfolio,
  free,
}: {
  portfolio: InvestmentPortfolioSummary;
  /** The accounts that cost nothing to hold, by name. */
  free: readonly string[];
}) {
  const formatEuro = useFormatCurrency();
  const { shown } = usePlanMoney();
  const t = useT();
  const locale = useLocale();

  const summary = useMemo(
    () =>
      buildFundCosts(
        portfolio.columns.flatMap((column) =>
          column.items.map((item) => ({
            positionId: item.id,
            name: item.name,
            walletId: item.walletId,
            marketValue: item.marketValue,
            ongoingCharge: item.ongoingCharge,
          })),
        ),
      ),
    [portfolio],
  );

  if (summary.rows.length === 0 && free.length === 0) {
    return null;
  }

  const priced = summary.rows.filter((row) => row.ongoingCharge !== null);
  const saving = savingAtCheapest(summary);

  return (
    <Section
      title={t("fundCost.title")}
      detail={
        summary.weightedAverage !== null
          ? `${formatCharge(summary.weightedAverage, locale)} ${t(
              "fundCost.weightedSuffix",
            )}`
          : undefined
      }
    >
      {priced.length > 0 ? (
        <View className="gap-1">
          <PrivateAmount
            numberOfLines={1}
            adjustsFontSizeToFit
            style={TYPE.figure}
          >
            {formatEuro(summary.totalAnnualCost)}
          </PrivateAmount>
          <Text variant="muted">
            {t("mix.aYearOn", {
              amount: shown(summary.coveredValue),
              years: HORIZON_YEARS,
              total: shown(
                costOverYears(summary.totalAnnualCost, HORIZON_YEARS),
              ),
            })}
          </Text>
        </View>
      ) : summary.rows.length > 0 ? (
        <Text variant="muted">{t("fundCost.emptyBody")}</Text>
      ) : null}

      {priced.length > 0 || free.length > 0 ? (
        <View>
          {priced.map((row) => (
            <PageRow
              key={row.positionId}
              surface={SHEET}
              name={row.name}
              detail={formatCharge(row.ongoingCharge, locale)}
              amount={formatEuro(row.annualCost ?? 0)}
            />
          ))}
          {free.map((name) => (
            <PageRow
              key={name}
              surface={SHEET}
              name={name}
              value={t("accounts.feesNone")}
              faint
            />
          ))}
        </View>
      ) : null}

      {saving !== null && summary.cheapest ? (
        <View className="rounded-card bg-well p-card">
          <Text variant="muted" className="text-base">
            {`${t("fundCost.cheapestPrefix")} ${summary.cheapest.name} ${t(
              "fundCost.cheapestAt",
              {
                charge: formatCharge(summary.cheapest.ongoingCharge, locale),
              },
            )} ${shown(summary.coveredValue)} ${t(
              "fundCost.wouldCost",
            )} ${shown(summary.costAtCheapest ?? 0)} ${t(
              "fundCost.differenceOf",
            )} `}
            <Text className="font-semibold">
              {`${shown(saving)} ${t("fundCost.aYear")}`}
            </Text>
          </Text>
        </View>
      ) : null}

      {summary.missingCount > 0 ? (
        <Text variant="muted">
          {`${t("fundCost.missingCharge", { count: summary.missingCount })}${
            summary.uncoveredValue > 0
              ? ` (${shown(summary.uncoveredValue)})`
              : ""
          }${t("fundCost.partialSuffix")}`}
        </Text>
      ) : null}
    </Section>
  );
}
