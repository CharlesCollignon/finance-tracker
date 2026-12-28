"use client";

import { useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { InvestmentPositionSheet } from "@/components/finance/InvestmentPositionSheet";
import { StatHero } from "@/components/finance/StatHero";
import { FadeIn, FadeInItem } from "@/components/motion/FadeIn";
import { AddAccountSheet } from "@/components/finance/accounts/AddAccountSheet";
import { SavingsAccountPanel } from "@/components/finance/accounts/SavingsAccountPanel";
import { PeaCard } from "@/components/finance/PeaCard";
import {
  accountShortName,
  isSavingsKind,
  type AccountId,
} from "@/components/finance/accounts/account-format";
import { AccountChips } from "@/components/finance/accounts/AccountChips";
import { removeWallet, saveAccountOrder } from "@/lib/actions/accounts";
import { useToast } from "@/components/layout/ToastProvider";
import type { SavingsAccountsRead } from "@/lib/queries/savings-accounts";
import { SAVINGS_KINDS } from "@finance/core/savings-accounts";
import type { InstrumentPriceSeries } from "@finance/core/instrument-price-series";
import type {
  UpcomingInvestment,
  WalletFundingNeed,
} from "@finance/core/investment-upcoming";
import {
  INVESTMENT_WALLET_IDS,
  type InvestmentWalletId,
} from "@finance/core/investments";
import type {
  SavingsAccountKind,
  WalletPlan,
} from "@finance/core/types/database";
import {
  portfolioHasActivity,
  recurringTemplatesForWallet,
  type InvestmentColumnSummary,
  type InvestmentPortfolioSummary,
  type InvestmentPositionItem,
} from "@finance/core/investment-positions";
import { cn } from "@/lib/utils";
import { useFormatCurrency } from "@/lib/use-currency";
import type { RecurringTemplateWithCategory } from "@finance/core/types/database";
import { ICON } from "@/lib/icon-scale";
import { useLocale, useT } from "@/lib/locale-context";
import { formatSigned } from "@finance/core/amount-sign";
import { formatSignedPercentOf } from "@finance/core/constants";
import { returnShare } from "@finance/core/holdings-overview";
import { WalletPanel } from "@/components/finance/investments/WalletPanel";
import type { InvestmentEvent } from "@finance/core/investment-events";

interface InvestmentsViewProps {
  /** The account to open on; the first one without it. */
  initialAccount?: AccountId | null;
  portfolio: InvestmentPortfolioSummary;
  recurringTemplates: RecurringTemplateWithCategory[];
  fundingNeeds: WalletFundingNeed[];
  /** The next purchase the recurring entries plan, if any. */
  nextPurchase: UpcomingInvestment | null;
  /** What each held instrument's price did, keyed by symbol. */
  priceSeries: Record<string, InstrumentPriceSeries>;
  /** The savings accounts the user has declared, and what each holds. */
  savings: SavingsAccountsRead;
  /** The wallets the user keeps: those with holdings, and those added. */
  keptWallets: InvestmentWalletId[];
  /** Every account kept, in the reader's order (`account-order.ts`). */
  accounts: AccountId[];
  /** What the recurring entries put into each savings account a month. */
  savingsMonthly: Partial<Record<SavingsAccountKind, number>>;
  /** Each wallet's plan row: the PEA's opening date and ceiling live there. */
  plans: WalletPlan[];
  /** What happened inside the wallets (migration 080), newest first. */
  events: InvestmentEvent[];
}

/**
 * Placements: every account the user keeps — the CTO, the PEA and crypto
 * first, then the rest, or in the order the reader dragged them into — one
 * at a time, and the way to add, remove or move one.
 *
 * The list is the user's own. It used to be all five wallets for everyone,
 * an assurance vie offered to a reader who will never open one and no place
 * at all for the LDDS they do have.
 */
export function InvestmentsView({
  initialAccount = null,
  portfolio,
  recurringTemplates,
  fundingNeeds,
  nextPurchase,
  priceSeries,
  savings,
  keptWallets,
  accounts,
  savingsMonthly,
  plans,
  events,
}: InvestmentsViewProps) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const { toast } = useToast();
  const [chosen, setChosen] = useState<AccountId | null>(initialAccount);
  const [addOpen, setAddOpen] = useState(false);
  // The account chosen, while it is still there; else the first one.
  const selected =
    chosen !== null && accounts.includes(chosen)
      ? chosen
      : (accounts[0] ?? null);
  const activeWallet: InvestmentWalletId =
    selected !== null && !isSavingsKind(selected) ? selected : "pea";
  const selectedSavings =
    selected !== null && isSavingsKind(selected)
      ? savings.accounts.find((account) => account.kind === selected)
      : undefined;
  const [editingItem, setEditingItem] = useState<InvestmentPositionItem | null>(
    null,
  );
  const [addingWallet, setAddingWallet] = useState<InvestmentWalletId | null>(
    null,
  );

  const trackedRecurringIds = useMemo(
    () =>
      new Set(
        portfolio.columns.flatMap((column) =>
          column.items
            .map((item) => item.recurringTemplateId)
            .filter((id): id is string => id !== null),
        ),
      ),
    [portfolio.columns],
  );

  const sheetOpen = editingItem !== null || addingWallet !== null;
  const sheetWallet = editingItem?.walletId ?? addingWallet ?? activeWallet;
  const recurringOptions = recurringTemplatesForWallet(
    sheetWallet,
    recurringTemplates,
    trackedRecurringIds,
  );

  const hasData = portfolioHasActivity(portfolio);
  // One tag per account something goes into each month: the wallets, then
  // the savings accounts, by the same rule the savings panel and the Plan use.
  const visibleFunding = [
    ...fundingNeeds
      .filter((need) => need.monthlyTotal > 0)
      .map((need) => ({
        id: need.walletId as AccountId,
        monthly: need.monthlyTotal,
      })),
    ...savings.accounts
      .map((account) => ({
        id: account.kind as AccountId,
        monthly: savingsMonthly[account.kind] ?? 0,
      }))
      .filter((tag) => tag.monthly > 0),
  ];
  const showPl = portfolio.hasMarketSnapshot && portfolio.totalGainLoss !== 0;
  const totalReturn = returnShare(
    portfolio.totalGainLoss,
    portfolio.totalInvested,
  );
  const savingsTotal = savings.accounts.reduce(
    (sum, account) => sum + account.balance.balance,
    0,
  );
  const total = savingsTotal + portfolio.totalMarketValue;
  const missingSavings = SAVINGS_KINDS.filter(
    (kind) => !savings.accounts.some((account) => account.kind === kind),
  );
  const missingWallets = INVESTMENT_WALLET_IDS.filter(
    (wallet) => !keptWallets.includes(wallet),
  );

  const activeColumn =
    portfolio.columns.find((entry) => entry.walletId === activeWallet) ??
    emptyColumn(activeWallet);

  // The header, the views and the quotes' refresh are Placements' layout's,
  // so they stay put while the views load.
  return (
    <>
      <FadeIn className="flex w-full min-w-0 flex-col items-center gap-8 md:gap-10">
        <FadeInItem className="w-full min-w-0">
          <StatHero
            label={t("accounts.total")}
            amount={formatEuro(total)}
            animateValue={total}
            format={formatEuro}
            subtitle={
              <p>
                {savings.accounts.length > 0 ? (
                  <span className="privacy-sensitive block">
                    {t("accounts.split", {
                      savings: formatEuro(savingsTotal),
                      investments: formatEuro(portfolio.totalMarketValue),
                    })}
                  </span>
                ) : null}
                <span className="privacy-amount">
                  {formatEuro(portfolio.totalInvested)}
                </span>{" "}
                {t("wallets.investedSuffix")}
                {showPl ? (
                  <>
                    {" · "}
                    <span
                      className={cn(
                        "privacy-amount font-mono font-medium",
                        portfolio.totalGainLoss > 0
                          ? "text-success"
                          : "text-destructive",
                      )}
                    >
                      {formatSigned(portfolio.totalGainLoss, formatEuro)}
                      {totalReturn !== null
                        ? ` (${formatSignedPercentOf(totalReturn, locale)})`
                        : null}
                    </span>
                  </>
                ) : null}
              </p>
            }
          />
        </FadeInItem>

        {visibleFunding.length > 0 || nextPurchase ? (
          <FadeInItem className="flex w-full flex-col items-center gap-3">
            {/* One row of tags rather than one sentence per wallet: three
                  lines of "Send to X €Y / month" is three lines of height for
                  three numbers, and the wallet name is label enough. */}
            {visibleFunding.length > 0 ? (
              <ul
                aria-label={t("wallets.fundingLabel")}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                {visibleFunding.map((tag) => (
                  <li
                    key={tag.id}
                    className="flex items-baseline gap-1.5 rounded-full px-3 py-1 text-xs text-muted-foreground sm:text-sm bg-muted/50"
                  >
                    <span>{accountShortName(tag.id, locale)}</span>
                    <span className="privacy-amount font-mono font-medium text-foreground tabular-nums">
                      {formatEuro(tag.monthly)}
                    </span>
                    <span>{t("wallets.perMonth")}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            {/* The one date a holder looks for: when the next purchase goes. */}
            {nextPurchase ? (
              <p className="privacy-sensitive text-center text-xs text-muted-foreground sm:text-sm">
                {t("wallets.nextContributionOn", {
                  date: nextPurchase.dateLabel,
                  amount: formatEuro(nextPurchase.amount),
                })}
                {" · "}
                {nextPurchase.name}
              </p>
            ) : null}
          </FadeInItem>
        ) : null}

        {accounts.length === 0 ? (
          <FadeInItem className="w-full">
            <EmptyState
              title={t("accounts.emptyTitle")}
              description={t("accounts.emptyBody")}
            >
              <Button onClick={() => setAddOpen(true)}>
                <Plus size={ICON.md} weight="bold" className="mr-1.5" />
                {t("accounts.add")}
              </Button>
            </EmptyState>
          </FadeInItem>
        ) : !hasData && savings.accounts.length === 0 ? (
          <FadeInItem className="w-full">
            <EmptyState
              title={t("wallets.emptyTitle")}
              description={t("wallets.emptyBody")}
            />
          </FadeInItem>
        ) : null}

        <FadeInItem className="w-full min-w-0">
          {accounts.length > 0 ? (
            <AccountChips
              accounts={accounts}
              selected={selected}
              onSelect={setChosen}
              onReorder={(order) => {
                void saveAccountOrder(order).then((result) => {
                  if (!result.success) {
                    toast(result.error, "error");
                  }
                });
              }}
              trailing={
                missingSavings.length + missingWallets.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setAddOpen(true)}
                    className={cn(
                      "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm text-muted-foreground lg:min-h-0 bg-muted/60",
                      "transition-colors duration-hover hover:bg-muted hover:text-foreground",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                  >
                    <Plus size={ICON.sm} weight="bold" aria-hidden />
                    {t("accounts.add")}
                  </button>
                ) : null
              }
            />
          ) : null}
        </FadeInItem>

        {selectedSavings ? (
          <FadeInItem className="w-full min-w-0">
            <SavingsAccountPanel
              key={selectedSavings.id}
              account={selectedSavings}
              monthly={savingsMonthly[selectedSavings.kind] ?? 0}
              linkable={savings.linkable}
            />
          </FadeInItem>
        ) : selected !== null ? (
          <FadeInItem className="w-full min-w-0">
            <WalletPanel
              key={activeWallet}
              column={activeColumn}
              priceSeries={priceSeries}
              events={events.filter((event) => event.wallet === activeWallet)}
              onEdit={setEditingItem}
              onAdd={() => setAddingWallet(activeWallet)}
              removeConfirm={t("accounts.removeWalletConfirm", {
                name: accountShortName(activeWallet, locale),
                count: activeColumn.items.length,
              })}
              onRemove={() => removeWallet(activeWallet)}
            />
          </FadeInItem>
        ) : null}

        {/* The PEA's ceiling and five-year clock are about the PEA alone,
              so they sit with it. */}
        {selected === "pea" ? (
          <FadeInItem className="w-full min-w-0">
            <PeaCard
              column={activeColumn}
              plan={plans.find((plan) => plan.wallet === "pea")}
            />
          </FadeInItem>
        ) : null}
      </FadeIn>

      <AddAccountSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        savingsKinds={missingSavings}
        wallets={missingWallets}
        savingsAvailable={savings.available}
        linkable={savings.linkable}
        onAdded={setChosen}
      />

      <InvestmentPositionSheet
        item={editingItem}
        walletId={sheetWallet}
        recurringOptions={recurringOptions}
        open={sheetOpen}
        onOpenChange={(open) => {
          if (!open) {
            setEditingItem(null);
            setAddingWallet(null);
          }
        }}
      />
    </>
  );
}

function emptyColumn(walletId: InvestmentWalletId): InvestmentColumnSummary {
  return {
    walletId,
    items: [],
    totalInvested: 0,
    totalMarketValue: 0,
    totalGainLoss: 0,
    hasMarketSnapshot: false,
    chartPoints: [],
  };
}
