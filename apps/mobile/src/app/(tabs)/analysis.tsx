import { View } from "react-native";
import { useRouter } from "expo-router";

import type { AccountId } from "@finance/core/allocation";
import { formatSignedPercentOf, todayIsoLocal } from "@finance/core/constants";
import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import { heldSymbols } from "@finance/core/holdings-overview";
import type { InstrumentPriceSeries } from "@finance/core/instrument-price-series";
import { returnUnavailableLabel } from "@finance/core/investment-returns";
import { fetchPriceSeriesBySymbol } from "@finance/core/market/fx";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  FRENCH_SAVINGS_2026,
  formatRate,
} from "@finance/core/savings-accounts";

import { PlacementsScreen } from "@/components/accounts/PlacementsScreen";
import { EventsCard } from "@/components/EventsCard";
import { FundCostCard } from "@/components/FundCostCard";
import { HoldingsCard } from "@/components/HoldingsCard";
import { PageRow } from "@/components/pages/parts";
import { WalletPlanPanel } from "@/components/WalletPlanPanel";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ScreenError } from "@/components/ScreenError";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import { getPlacementsData, keptAccounts } from "@/lib/placements-data";
import { useAuth } from "@/providers/AuthProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";

/**
 * Placements' Analyse view: what each account earns a year, how the money is
 * spread across them, and what holding it costs — the cards that used to
 * trail under the accounts, given a view of their own so the accounts stay
 * the accounts.
 *
 * A savings account is part of each: it earns its rate (net of the tax on
 * its interest), it is a share of the split, and it costs nothing to hold.
 */
export default function AnalysisScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { user } = useAuth();

  const { data, loading, refreshing, onRefreshAll, onRefresh, error } = useRefreshable(
    async () => (user ? getPlacementsData(user.id, locale) : null),
    [user?.id, locale],
  );

  const kept = data ? keptAccounts(data) : null;
  // The price lines of what is held, read after the screen, as on Comptes:
  // the list stands without them and gains its « Cours » column when they come.
  const symbolsKey = (data ? heldSymbols(data.portfolio) : []).sort().join(",");
  const { data: priceSeries } = useRefreshable(
    async (): Promise<Record<string, InstrumentPriceSeries>> =>
      symbolsKey
        ? fetchPriceSeriesBySymbol(symbolsKey.split(","), todayIsoLocal())
        : {},
    [symbolsKey],
  );
  const savings = data?.savings.accounts ?? [];
  const wallets = kept?.wallets ?? [];
  const hasAccounts = savings.length > 0 || wallets.length > 0;
  const returns = data?.returns ?? null;
  const returnByWallet = new Map(
    (returns?.wallets ?? []).map((row) => [row.walletId, row]),
  );

  // What goes in each month, wallets and savings accounts alike, so the
  // split's suggestion is in real money.
  const monthlyContribution =
    (data?.fundingNeeds ?? []).reduce(
      (sum, need) => sum + need.monthlyTotal,
      0,
    ) +
    savings.reduce(
      (sum, view) => sum + (kept?.savingsMonthly[view.account.kind] ?? 0),
      0,
    );

  const rows: {
    id: AccountId;
    value?: string;
    detail?: string | null;
  }[] = [
    ...savings.map((view) => ({
      id: view.account.kind as AccountId,
      value: formatRate(
        view.rate * (1 - FRENCH_SAVINGS_2026[view.account.kind].taxOnInterest),
        locale,
      ),
      detail: t("mix.netOfTax"),
    })),
    ...wallets.map((wallet) => {
      const entry = returnByWallet.get(wallet);
      const rate = entry?.rate ?? null;
      return {
        id: wallet as AccountId,
        value: rate === null ? undefined : formatSignedPercentOf(rate, locale),
        detail:
          rate === null
            ? returnUnavailableLabel(entry?.unavailableReason ?? null, locale)
            : null,
      };
    }),
  ];

  return (
    <PlacementsScreen
      portfolio={data?.portfolio ?? null}
      savingsTotal={kept?.savingsTotal}
    >
      <ScreenBody gap={44} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {!data || !kept ? (
          loading || !error ? (
            <ScreenSkeleton rows={6} />
          ) : (
            <ScreenError message={error} onRetry={onRefresh} />
          )
        ) : !hasAccounts ? (
          <EmptyState
            title={t("accounts.emptyTitle")}
            description={t("accounts.emptyBody")}
          >
            <Button
              label={t("accounts.add")}
              size="lg"
              onPress={() => router.replace("/investments")}
            />
          </EmptyState>
        ) : (
          <>
            {/* What each account earns a year: measured for a wallet, its
                rate for a savings account. */}
            <Section title={t("wallets.returnTitle")}>
              {wallets.length > 0 ? (
                returns?.total.rate != null ? (
                  <Text
                    variant="figure"
                    className={
                      returns.total.rate < 0
                        ? "text-destructive"
                        : "text-success"
                    }
                  >
                    {formatSignedPercentOf(returns.total.rate, locale)}
                  </Text>
                ) : (
                  <Text variant="muted" className="text-base">
                    {returnUnavailableLabel(
                      returns?.total.unavailableReason ?? null,
                      locale,
                    )}
                  </Text>
                )
              ) : null}
              <View>
                {rows.map((row) => (
                  <PageRow
                    key={row.id}
                    surface={PHONE_PALETTE.sheet}
                    name={t(ENVELOPE_SHORT_KEYS[row.id])}
                    detail={row.detail}
                    value={row.value ?? "—"}
                    faint={row.value === undefined}
                  />
                ))}
              </View>
              <Text variant="muted">
                {[
                  wallets.length > 0 ? t("wallets.returnBody") : null,
                  savings.length > 0 ? t("accounts.returnSavingsHint") : null,
                ]
                  .filter(Boolean)
                  .join(" ")}
              </Text>
            </Section>

            {wallets.length > 0 ? (
              <HoldingsCard
                portfolio={kept.keptPortfolio}
                priceSeries={priceSeries ?? {}}
              />
            ) : null}

            <WalletPlanPanel
              portfolio={kept.keptPortfolio}
              savings={savings}
              plans={data.plans}
              monthlyContribution={monthlyContribution}
            />

            {wallets.length > 0 ? <EventsCard events={data.events} /> : null}

            {/* Fees last: a figure worth checking once a year, not on every
                visit. */}
            <FundCostCard
              portfolio={kept.keptPortfolio}
              free={savings.map((view) =>
                t(ENVELOPE_SHORT_KEYS[view.account.kind]),
              )}
            />
          </>
        )}
      </ScreenBody>
    </PlacementsScreen>
  );
}
