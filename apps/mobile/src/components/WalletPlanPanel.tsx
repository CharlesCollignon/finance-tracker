import { useMemo, useState } from "react";
import { View } from "react-native";

import {
  buildAllocation,
  formatWeight,
  suggestContributionSplit,
  type AccountId,
  type AccountTarget,
} from "@finance/core/allocation";
import { capitalised } from "@finance/core/constants";
import { ENVELOPE_SHORT_KEYS } from "@finance/core/future-plan";
import type { InvestmentPortfolioSummary } from "@finance/core/investment-positions";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import type { WalletPlan } from "@finance/core/types/database";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Bleed, Section } from "@/components/ui/Section";
import { PageRow, ShareBar } from "@/components/pages/parts";
import { usePlanMoney } from "@/components/plan/format";
import { PrivateAmount } from "@/components/PrivateAmount";
import { EntrySheet, SaveButton } from "@/components/sheet/EntrySheet";
import { Text } from "@/components/ui/Text";
import { saveAccountTargets } from "@/lib/mutations";
import type { SavingsAccountView } from "@/lib/savings-accounts";
import { useToast } from "@/providers/ToastProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { resolveMessage } from "@finance/core/i18n/t";

interface WalletPlanPanelProps {
  /** The wallets kept, and only them. */
  portfolio: InvestmentPortfolioSummary;
  /** The savings accounts declared. */
  savings: readonly SavingsAccountView[];
  plans: WalletPlan[];
  /** Typical monthly contribution, so the split is in real money. */
  monthlyContribution: number;
}

/**
 * The part of Placements that says what to do, rather than what is.
 *
 * Mirrors the web panel: how far the split across every account kept — the
 * savings accounts beside the wallets — has drifted from what the user
 * intended, where the next contribution should go to close the gap without
 * selling anything. The PEA's ceiling and five-year clock are about that one
 * account, so they sit under it on the accounts view (`PeaCard`).
 */
export function WalletPlanPanel({
  portfolio,
  savings,
  plans,
  monthlyContribution,
}: WalletPlanPanelProps) {
  const t = useT();
  const locale = useLocale();
  const { whole, hidden } = usePlanMoney();
  const [editing, setEditing] = useState(false);

  const planByWallet = useMemo(
    () => new Map(plans.map((plan) => [plan.wallet, plan])),
    [plans],
  );

  const accounts: AccountId[] = useMemo(
    () => [
      ...savings.map((view) => view.account.kind),
      ...portfolio.columns.map((column) => column.walletId),
    ],
    [savings, portfolio.columns],
  );

  const targets: AccountTarget[] = useMemo(
    () => [
      ...savings.map((view) => ({
        accountId: view.account.kind as AccountId,
        targetWeight:
          view.account.target_weight === null ||
          view.account.target_weight === undefined
            ? null
            : Number(view.account.target_weight),
      })),
      ...portfolio.columns.map((column) => {
        const weight = planByWallet.get(column.walletId)?.target_weight;
        return {
          accountId: column.walletId as AccountId,
          targetWeight:
            weight === null || weight === undefined ? null : Number(weight),
        };
      }),
    ],
    [savings, portfolio.columns, planByWallet],
  );

  const allocation = useMemo(
    () =>
      buildAllocation(
        [
          ...savings.map((view) => ({
            accountId: view.account.kind as AccountId,
            value: view.balance.balance,
          })),
          ...portfolio.columns.map((column) => ({
            accountId: column.walletId as AccountId,
            value: column.totalMarketValue,
          })),
        ],
        targets,
        accounts,
      ),
    [savings, portfolio.columns, targets, accounts],
  );

  const split = useMemo(
    () => suggestContributionSplit(allocation, monthlyContribution),
    [allocation, monthlyContribution],
  );

  const aimed = allocation.targetCoverage > 0;

  return (
    <Section
      title={t("position.allocation")}
      action={
        <Button
          label={t(aimed ? "position.editTargets" : "position.setTargets")}
          variant="secondary"
          size="sm"
          onPress={() => setEditing(true)}
        />
      }
    >
      <Bleed style={{ marginBottom: -10 }}>
        {allocation.rows.map((row) => {
          const name = t(ENVELOPE_SHORT_KEYS[row.accountId]);
          const now = formatWeight(row.currentWeight, locale);
          const off =
            row.status === "over" || row.status === "under"
              ? t(
                  row.status === "over"
                    ? "position.pointsAbove"
                    : "position.pointsBelow",
                  { count: Math.abs(Math.round(row.driftPoints ?? 0)) },
                )
              : null;
          const details = [
            row.targetWeight !== null
              ? t("position.shareNowTarget", {
                  share: now,
                  target: formatWeight(row.targetWeight, locale),
                })
              : now,
            off ? capitalised(off) : null,
          ].filter((line) => line !== null);
          return (
            <ShareBar
              key={row.accountId}
              surface={PHONE_PALETTE.sheet}
              share={row.currentWeight}
              aim={row.targetWeight}
              name={name}
              amount={whole(row.value)}
              details={hidden ? [] : details}
              label={hidden ? name : `${name}. ${details.join(". ")}`}
            />
          );
        })}
      </Bleed>

      {allocation.needsRebalance && split.length > 0 ? (
        <View className="gap-2 rounded-card bg-well p-card">
          <Text variant="muted" className="text-base">
            {`${t("position.nextContributionBefore")} `}
            <PrivateAmount className="text-base font-semibold">
              {whole(monthlyContribution)}
            </PrivateAmount>
            {` ${t("position.nextContributionAfter")}`}
          </Text>
          <View>
            {split.map((row) => (
              <PageRow
                key={row.accountId}
                surface={PHONE_PALETTE.sheet}
                name={t(ENVELOPE_SHORT_KEYS[row.accountId])}
                amount={whole(row.amount)}
              />
            ))}
          </View>
        </View>
      ) : null}

      {aimed ? null : (
        <Text variant="muted">{t("position.noTargetHint")}</Text>
      )}
      {editing ? (
        <TargetSheet initial={targets} onClose={() => setEditing(false)} />
      ) : null}
    </Section>
  );
}

/** The share meant for each account: they add up to a hundred, or wait. */
function TargetSheet({
  initial,
  onClose,
}: {
  initial: AccountTarget[];
  onClose: () => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [draft, setDraft] = useState(() =>
    initial.map((target) => ({
      accountId: target.accountId,
      percent: String(Math.round((target.targetWeight ?? 0) * 100)),
    })),
  );

  const total = draft.reduce((sum, row) => sum + (Number(row.percent) || 0), 0);

  async function save() {
    setPending(true);
    const result = await saveAccountTargets(
      draft.map((row) => ({
        accountId: row.accountId,
        targetWeight: (Number(row.percent) || 0) / 100,
      })),
    );
    setPending(false);

    if (result.error) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(t("position.targetsSaved"), "success");
    onClose();
  }

  return (
    <EntrySheet
      onClose={onClose}
      title={t("position.setTargets")}
      closeLabel={t("position.close")}
      footer={
        <SaveButton
          // What it waits for, until the shares make a whole.
          label={
            pending
              ? t("position.saving")
              : total === 100
                ? t("position.saveTargets")
                : total < 100
                  ? t("position.targetTotalShort", { left: 100 - total })
                  : t("position.targetTotalOver", { over: total - 100 })
          }
          disabled={pending || total !== 100}
          onPress={() => void save()}
        />
      }
    >
      <View className="gap-3 pt-2">
        {draft.map((row) => (
          <View
            key={row.accountId}
            className="flex-row items-center justify-between gap-4"
          >
            <Text className="min-w-0 flex-1 font-medium">
              {t(ENVELOPE_SHORT_KEYS[row.accountId])}
            </Text>
            <View className="w-28">
              <Input
                value={row.percent}
                onChangeText={(value) =>
                  setDraft((current) =>
                    current.map((item) =>
                      item.accountId === row.accountId
                        ? { ...item, percent: value.replace(/[^0-9]/g, "") }
                        : item,
                    ),
                  )
                }
                keyboardType="number-pad"
                selectTextOnFocus
                accessibilityLabel={t("position.targetPercentFor", {
                  wallet: t(ENVELOPE_SHORT_KEYS[row.accountId]),
                })}
                className="pr-11 text-right"
              />
              <View
                pointerEvents="none"
                className="absolute bottom-0 right-4 top-0 justify-center"
              >
                <Text variant="muted" className="text-base">
                  %
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </EntrySheet>
  );
}
