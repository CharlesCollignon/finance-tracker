import { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View } from "react-native";

import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import {
  INVESTMENT_WALLET_IDS,
  INVESTMENT_WALLET_NAME_KEYS,
  type InvestmentWalletId,
} from "@finance/core/investments";
import {
  capitalised,
  formatSignedPercentOf,
  todayIsoLocal,
} from "@finance/core/constants";
import {
  nextUpcomingByWallet,
  type UpcomingInvestment,
} from "@finance/core/investment-upcoming";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import { fetchPriceSeriesBySymbol } from "@finance/core/market/fx";
import type { InstrumentPriceSeries } from "@finance/core/instrument-price-series";
import type {
  InvestmentPortfolioSummary,
  InvestmentPositionItem,
} from "@finance/core/investment-positions";
import type { SavingsAccountKind } from "@finance/core/types/database";

import {
  AddAccountSheet,
  type AccountKey,
} from "@/components/accounts/AddAccountSheet";
import { AccountTiles } from "@/components/accounts/AccountTiles";
import { PlacementsScreen } from "@/components/accounts/PlacementsScreen";
import { NewPositionSheet } from "@/components/accounts/NewPositionSheet";
import { WalletEventsSheet } from "@/components/accounts/WalletEventsSheet";
import { PageRow } from "@/components/pages/parts";
import { PeaCard } from "@/components/PeaCard";
import { usePlanMoney } from "@/components/plan/format";
import { SavingsAccountCard } from "@/components/accounts/SavingsAccountCard";
import { InvestmentPositionCard } from "@/components/InvestmentPositionCard";
import { InvestmentPositionSheet } from "@/components/InvestmentPositionSheet";
import { Button } from "@/components/ui/Button";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { PrivateAmount } from "@/components/PrivateAmount";
import { ScreenBody } from "@/components/ui/Screen";
import { Section } from "@/components/ui/Section";
import { ScreenSkeleton } from "@/components/ui/Skeleton";
import { ScreenError } from "@/components/ScreenError";
import { Text } from "@/components/ui/Text";
import { useRefreshable } from "@/hooks/useRefreshable";
import { cn } from "@/lib/cn";
import { getPlacementsData, keptAccounts } from "@/lib/placements-data";
import { saveAccountOrder } from "@/lib/mutations";
import { linkableBankAccounts, removeWallet } from "@/lib/savings-accounts";
import { useAuth } from "@/providers/AuthProvider";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { resolveMessage } from "@finance/core/i18n/t";
import { formatSigned } from "@finance/core/amount-sign";

function isSavingsKey(key: AccountKey): key is SavingsAccountKind {
  return !INVESTMENT_WALLET_IDS.includes(key as InvestmentWalletId);
}

/**
 * Placements' first view: what each account holds. What they earn, how the
 * money is spread and what it costs are the Analyse view's
 * (`analysis.tsx`), so this one stays the accounts themselves.
 */
export default function InvestmentsScreen() {
  const t = useT();
  const locale = useLocale();
  const { user } = useAuth();
  const { whole } = usePlanMoney();
  const { toast } = useToast();
  const router = useRouter();
  // `?account=pea`, from Patrimoine's cards: the account to open on. Taken
  // once per link, then the link forgotten: the screen stays mounted behind
  // the pages, and the same card pressed again must open the same account.
  const params = useLocalSearchParams<{ account?: string }>();
  const [chosen, setChosen] = useState<AccountKey | null>(
    (params.account as AccountKey | undefined) ?? null,
  );
  const [linked, setLinked] = useState(params.account);
  if (linked !== params.account) {
    setLinked(params.account);
    if (params.account) {
      setChosen(params.account as AccountKey);
    }
  }
  useEffect(() => {
    if (params.account) {
      router.setParams({ account: undefined });
    }
  }, [params.account, router]);
  const [adding, setAdding] = useState(false);
  const [newPositionIn, setNewPositionIn] = useState<InvestmentWalletId | null>(
    null,
  );
  const [removingWallet, setRemovingWallet] =
    useState<InvestmentWalletId | null>(null);
  const [eventsWallet, setEventsWallet] = useState<InvestmentWalletId | null>(
    null,
  );
  const [removePending, setRemovePending] = useState(false);
  const [editingPosition, setEditingPosition] =
    useState<InvestmentPositionItem | null>(null);

  const { data, loading, refreshing, onRefreshAll, onRefresh, error } = useRefreshable(
    async () => (user ? getPlacementsData(user.id, locale) : null),
    [user?.id, locale],
  );

  const portfolio = data?.portfolio;
  // Each holding's own price over a year, for the faint line behind its row.
  // Apart from the rest, as on the web: it asks the market, and the screen
  // does not wait on it.
  const heldSymbols = [
    ...new Set(
      (portfolio?.columns ?? []).flatMap((column) =>
        column.items.flatMap((item) =>
          item.instrumentSymbol ? [item.instrumentSymbol] : [],
        ),
      ),
    ),
  ].sort();
  const symbolsKey = heldSymbols.join(",");
  const { data: priceSeries } = useRefreshable(
    async (): Promise<Record<string, InstrumentPriceSeries>> =>
      symbolsKey
        ? fetchPriceSeriesBySymbol(symbolsKey.split(","), todayIsoLocal())
        : {},
    [symbolsKey],
  );
  const upcoming = data?.upcoming ?? [];
  const nextByWallet = nextUpcomingByWallet(upcoming);

  // The accounts the user keeps — their savings accounts, and the wallets
  // with positions or that they added — in their order: the CTO, the PEA and
  // crypto first, or the one they dragged them into.
  const kept = data ? keptAccounts(data) : null;
  const savings = data?.savings ?? { accounts: [], bankAccounts: [] };
  const wallets = kept?.wallets ?? [];
  const savingsKinds = kept?.savingsKinds ?? [];
  const accounts: AccountKey[] = kept?.accounts ?? [];
  const active: AccountKey | null =
    chosen && accounts.includes(chosen) ? chosen : (accounts[0] ?? null);
  const activeWallet =
    active && !isSavingsKey(active) ? (active as InvestmentWalletId) : null;
  const activeSavings = active
    ? savings.accounts.find((view) => view.account.kind === active)
    : undefined;
  const activeColumn = activeWallet
    ? portfolio?.columns.find((entry) => entry.walletId === activeWallet)
    : undefined;
  const activeItems = activeColumn?.items ?? [];
  // The soonest contribution across every account, for the summary.
  const nextContribution =
    Object.values(nextByWallet).sort((left, right) =>
      left.date.localeCompare(right.date),
    )[0] ?? null;

  const savingsMonthly = kept?.savingsMonthly ?? {};
  // What goes in each month, every account together.
  const monthly =
    (data?.fundingNeeds ?? []).reduce(
      (sum, need) => sum + need.monthlyTotal,
      0,
    ) +
    savingsKinds.reduce((sum, kind) => sum + (savingsMonthly[kind] ?? 0), 0);
  const activeEvents = (data?.events ?? []).filter(
    (event) => event.wallet === activeWallet,
  ).length;

  async function confirmRemoveWallet() {
    if (!removingWallet) {
      return;
    }
    const wallet = removingWallet;
    setRemovePending(true);
    const result = await removeWallet(wallet);
    setRemovePending(false);
    setRemovingWallet(null);
    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("accounts.removed", { name: t(ENVELOPE_SHORT_KEYS[wallet]) }));
    setChosen(null);
  }

  return (
    <PlacementsScreen
      portfolio={portfolio ?? null}
      savingsTotal={kept?.savingsTotal}
    >
      <ScreenBody gap={40} refresh={{ refreshing, onRefresh: onRefreshAll }}>
        {!data || !portfolio ? (
          loading || !error ? (
            <ScreenSkeleton rows={4} />
          ) : (
            <ScreenError message={error} onRetry={onRefresh} />
          )
        ) : accounts.length === 0 ? (
          <EmptyState
            title={t("accounts.emptyTitle")}
            description={t("accounts.emptyBody")}
          >
            <Button
              label={t("accounts.add")}
              size="lg"
              onPress={() => setAdding(true)}
            />
          </EmptyState>
        ) : (
          <>
            <AccountTiles
              label={t("accounts.yourAccounts")}
              tiles={accounts.map((id) => ({
                value: id,
                label: t(ENVELOPE_SHORT_KEYS[id]),
                amount: whole(
                  isSavingsKey(id)
                    ? (savings.accounts.find((view) => view.account.kind === id)
                        ?.balance.balance ?? 0)
                    : (portfolio.columns.find((entry) => entry.walletId === id)
                        ?.totalMarketValue ?? 0),
                ),
              }))}
              value={active}
              onChange={setChosen}
              onReorder={(order) => {
                void saveAccountOrder(order, locale).then((result) => {
                  if (!result.success) {
                    toast(resolveMessage(t, result.error), "error");
                  }
                });
              }}
              onAdd={() => setAdding(true)}
            />

            {activeSavings ? (
              <SavingsAccountCard
                key={activeSavings.account.id}
                view={activeSavings}
                monthly={savingsMonthly[activeSavings.account.kind] ?? 0}
                bankAccounts={linkableBankAccounts(
                  savings,
                  activeSavings.account.bank_account_id ?? undefined,
                )}
              />
            ) : null}

            {activeWallet ? (
              <Section
                title={t(INVESTMENT_WALLET_NAME_KEYS[activeWallet])}
                detail={
                  activeItems.length === 0 ? undefined : (
                    <WalletLine column={activeColumn} />
                  )
                }
              >
                {activeItems.length === 0 ? (
                  <View className="gap-2">
                    <Text variant="muted" className="text-base">
                      {t("wallets.noItems")}
                    </Text>
                    <Text variant="muted">{t("wallets.trackBody")}</Text>
                  </View>
                ) : (
                  // One to a line, the width of the sheet.
                  <View className="gap-2.5">
                    {activeItems.map((item) => (
                      <InvestmentPositionCard
                        key={item.id}
                        item={item}
                        priceLine={
                          item.instrumentSymbol
                            ? priceSeries?.[item.instrumentSymbol]?.["1Y"]
                            : undefined
                        }
                        onEdit={() => setEditingPosition(item)}
                      />
                    ))}
                  </View>
                )}
                <View className="flex-row flex-wrap gap-2">
                  <Button
                    label={t("position.addItem")}
                    variant="secondary"
                    onPress={() => setNewPositionIn(activeWallet)}
                  />
                  {/* What happened inside the account: a sale, a dividend, a
                      fee, typed or read off the broker's export. The Analyse
                      view adds them up by year. */}
                  <Button
                    label={
                      activeEvents > 0
                        ? t("events.count", { count: activeEvents })
                        : t("events.open")
                    }
                    variant="secondary"
                    onPress={() => setEventsWallet(activeWallet)}
                  />
                </View>
                <RemoveLine
                  label={t("accounts.remove")}
                  onPress={() => setRemovingWallet(activeWallet)}
                />
              </Section>
            ) : null}

            {/* The PEA's ceiling and five-year clock are about this one
                account, so they sit under it rather than in the analysis. */}
            {activeWallet === "pea" ? (
              <PeaCard
                invested={activeColumn?.totalInvested ?? 0}
                plan={data.plans.find((plan) => plan.wallet === "pea")}
              />
            ) : null}

            <PutIn
              streak={data.streak}
              next={nextContribution}
              monthly={monthly}
            />
          </>
        )}
      </ScreenBody>

      {editingPosition ? (
        <InvestmentPositionSheet
          key={editingPosition.id}
          item={editingPosition}
          onClose={() => setEditingPosition(null)}
        />
      ) : null}
      <NewPositionSheet
        wallet={newPositionIn}
        onClose={() => setNewPositionIn(null)}
      />
      <WalletEventsSheet
        wallet={eventsWallet}
        events={(data?.events ?? []).filter(
          (event) => event.wallet === eventsWallet,
        )}
        onClose={() => setEventsWallet(null)}
        onChanged={onRefresh}
      />
      <AddAccountSheet
        open={adding}
        takenSavings={savingsKinds}
        takenWallets={wallets}
        bankAccounts={linkableBankAccounts(savings)}
        onClose={() => setAdding(false)}
        onAdded={setChosen}
      />
      <ConfirmSheet
        open={removingWallet !== null}
        title={
          removingWallet
            ? t("accounts.removeWalletConfirm", {
                name: t(ENVELOPE_SHORT_KEYS[removingWallet]),
                count:
                  portfolio?.columns.find(
                    (column) => column.walletId === removingWallet,
                  )?.items.length ?? 0,
              })
            : ""
        }
        confirmLabel={t("accounts.remove")}
        pending={removePending}
        onCancel={() => setRemovingWallet(null)}
        onConfirm={() => void confirmRemoveWallet()}
      />
    </PlacementsScreen>
  );
}

/** What went into a wallet, and what that has made. */
function WalletLine({
  column,
}: {
  column: InvestmentPortfolioSummary["columns"][number] | undefined;
}) {
  const t = useT();
  const locale = useLocale();
  const { whole } = usePlanMoney();
  if (!column) {
    return null;
  }
  const { totalInvested, totalGainLoss, hasMarketSnapshot } = column;
  const made = hasMarketSnapshot && totalInvested > 0 && totalGainLoss !== 0;
  return (
    <Text variant="muted">
      <PrivateAmount className="text-sm text-muted-foreground">
        {whole(totalInvested)}
      </PrivateAmount>
      {` ${t("wallets.investedSuffix")}`}
      {made ? ", " : ""}
      {made ? (
        <PrivateAmount
          className={cn(
            "text-sm font-medium",
            totalGainLoss > 0 ? "text-success" : "text-destructive",
          )}
        >
          {`${formatSigned(totalGainLoss, whole)} (${formatSignedPercentOf(
            totalGainLoss / totalInvested,
            locale,
          )})`}
        </PrivateAmount>
      ) : null}
    </Text>
  );
}

/** What goes into the accounts, all together: each month, and next. */
function PutIn({
  streak,
  next,
  monthly,
}: {
  /** Months running with a contribution. */
  streak: number;
  /** The next contribution the recurring entries call for. */
  next: UpcomingInvestment | null;
  monthly: number;
}) {
  const t = useT();
  const formatEuro = useFormatCurrency();
  if (streak <= 0 && !next && monthly <= 0) {
    return null;
  }
  return (
    <Section
      title={t("mix.putIn")}
      detail={
        streak > 0
          ? t("wallets.contributionStreak", { count: streak })
          : undefined
      }
      gap={6}
    >
      <View>
        {monthly > 0 ? (
          <PageRow
            surface={PHONE_PALETTE.sheet}
            name={t("mix.eachMonth")}
            amount={formatEuro(monthly)}
          />
        ) : null}
        {next ? (
          <PageRow
            surface={PHONE_PALETTE.sheet}
            name={t("mix.nextPutIn")}
            detail={capitalised(next.dateLabel)}
            amount={formatEuro(next.amount)}
          />
        ) : null}
      </View>
    </Section>
  );
}
