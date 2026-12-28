import { useState } from "react";
import { View } from "react-native";

import { parseTypedAmount } from "@finance/core/amount-input";
import { capitalised, formatShortDate } from "@finance/core/constants";
import {
  ENVELOPE_NAME_KEYS,
  ENVELOPE_SHORT_KEYS,
} from "@finance/core/future-plan";
import { resolveMessage } from "@finance/core/i18n/t";
import { PHONE_PALETTE } from "@finance/core/phone-palettes";
import {
  FRENCH_SAVINGS_2026,
  SAVINGS_KIND_RATE_KEYS,
  SAVINGS_KIND_TAX_KEYS,
  yearlyInterest,
  formatRate,
} from "@finance/core/savings-accounts";
import type { BankAccount } from "@finance/core/types/database";

import { KIND_INK } from "@/components/add/kind-ink";
import { PageRow, ShareBar } from "@/components/pages/parts";
import { percentDigits, usePlanMoney } from "@/components/plan/format";
import {
  EntrySheet,
  FigureInput,
  SaveButton,
} from "@/components/sheet/EntrySheet";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { RemoveLine } from "@/components/ui/RemoveLine";
import { Bleed, Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import {
  removeSavingsAccount,
  unlinkSavingsAccount,
  updateSavingsAccount,
  type SavingsAccountView,
} from "@/lib/savings-accounts";
import { toTypedAmount } from "@/lib/typed-amount";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

import { BankChoice } from "./AddAccountSheet";

const SHEET = PHONE_PALETTE.sheet;

/** What can be changed about it, each in a sheet of its own. */
type Editing = "balance" | "rate" | "bank";

/**
 * One savings account: how full it is, what it pays after tax, what goes in
 * each month, and the few things to change about it. What it holds is on its
 * tile, right over this.
 */
export function SavingsAccountCard({
  view,
  monthly,
  bankAccounts,
}: {
  view: SavingsAccountView;
  /** What the recurring entries put into it each month. */
  monthly: number;
  /** The bank accounts it could read its balance from. */
  bankAccounts: readonly BankAccount[];
}) {
  const t = useT();
  const locale = useLocale();
  const formatEuro = useFormatCurrency();
  const { whole, shown } = usePlanMoney();
  const { toast } = useToast();
  const { account, balance, rate } = view;
  const preset = FRENCH_SAVINGS_2026[account.kind];
  const name = t(ENVELOPE_SHORT_KEYS[account.kind]);
  const linked = balance.source === "bank";
  const ownRate = account.kind === "pel" || account.kind === "livret";

  const [editing, setEditing] = useState<Editing | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);

  async function unlink() {
    setPending(true);
    const result = await unlinkSavingsAccount(view);
    setPending(false);
    toast(
      result.error ? resolveMessage(t, result.error) : t("accounts.saved"),
      result.error ? "error" : "success",
    );
  }

  async function remove() {
    setPending(true);
    const result = await removeSavingsAccount(account.id);
    setPending(false);
    setConfirming(false);
    toast(
      result.error
        ? resolveMessage(t, result.error)
        : t("accounts.removed", { name }),
      result.error ? "error" : "success",
    );
  }

  const { ceiling } = preset;
  const full = ceiling !== null && balance.balance >= ceiling;
  const filled = !ceiling
    ? null
    : full
      ? t("accounts.ceilingReached")
      : t("accounts.ceilingOf", {
          balance: shown(balance.balance),
          ceiling: whole(ceiling),
        });

  return (
    <Section
      title={t(ENVELOPE_NAME_KEYS[account.kind])}
      detail={[
        capitalised(
          t(linked ? "accounts.balanceFromBank" : "mix.balanceOn", {
            date: formatShortDate(balance.asOf, locale),
          }),
        ),
        balance.added > 0
          ? t("accounts.addedSince", { amount: shown(balance.added) })
          : null,
      ]
        .filter(Boolean)
        .join(", ")}
    >
      {ceiling && filled ? (
        <Bleed>
          <ShareBar
            surface={SHEET}
            share={Math.min(1, balance.balance / ceiling)}
            name={t("mix.ceiling")}
            amount={whole(ceiling)}
            details={[filled]}
            label={`${t("mix.ceiling")}. ${filled}`}
          />
        </Bleed>
      ) : null}

      <View>
        <PageRow
          surface={SHEET}
          name={t("mix.yearlyRate")}
          detail={t(SAVINGS_KIND_RATE_KEYS[account.kind])}
          value={formatRate(rate, locale)}
        />
        <PageRow
          surface={SHEET}
          name={t("mix.yearlyInterest")}
          detail={t(SAVINGS_KIND_TAX_KEYS[account.kind])}
          amount={`≈ ${whole(yearlyInterest(balance.balance, account))}`}
        />
        <PageRow
          surface={SHEET}
          name={t("mix.eachMonth")}
          detail={
            monthly > 0
              ? view.categoryName && !linked
                ? t("accounts.categoryLine", { category: view.categoryName })
                : null
              : t("accounts.monthlyNone")
          }
          amount={monthly > 0 ? formatEuro(monthly) : undefined}
        />
      </View>
      {!preset.liquid ? (
        <Text variant="muted">{t("accounts.notLiquid")}</Text>
      ) : null}

      <View className="flex-row flex-wrap gap-2">
        {!linked ? (
          <Button
            label={t("accounts.updateBalance")}
            variant="secondary"
            onPress={() => setEditing("balance")}
          />
        ) : null}
        {ownRate ? (
          <Button
            label={t("accounts.editRate")}
            variant="secondary"
            onPress={() => setEditing("rate")}
          />
        ) : null}
        {linked ? (
          <Button
            label={t("accounts.unlinkBank")}
            variant="secondary"
            disabled={pending}
            onPress={() => void unlink()}
          />
        ) : bankAccounts.length > 0 ? (
          <Button
            label={t("accounts.linkBank")}
            variant="secondary"
            onPress={() => setEditing("bank")}
          />
        ) : null}
      </View>
      <RemoveLine
        label={t("accounts.remove")}
        onPress={() => setConfirming(true)}
      />

      {editing ? (
        <EditSheet
          key={editing}
          editing={editing}
          view={view}
          bankAccounts={bankAccounts}
          onClose={() => setEditing(null)}
        />
      ) : null}
      <ConfirmSheet
        open={confirming}
        title={t("accounts.removeSavingsConfirm", { name })}
        confirmLabel={t("accounts.remove")}
        pending={pending}
        onCancel={() => setConfirming(false)}
        onConfirm={() => void remove()}
      />
    </Section>
  );
}

/** The balance, the rate, or the bank account it is read from. */
function EditSheet({
  editing,
  view,
  bankAccounts,
  onClose,
}: {
  editing: Editing;
  view: SavingsAccountView;
  bankAccounts: readonly BankAccount[];
  onClose: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { toast } = useToast();
  const { account, balance, rate } = view;
  const preset = FRENCH_SAVINGS_2026[account.kind].rate;
  const [typed, setTyped] = useState(() =>
    editing === "rate"
      ? percentDigits(rate, locale, 2)
      : toTypedAmount(balance.balance, locale),
  );
  const [bank, setBank] = useState<string | null>(
    bankAccounts[0]?.provider_account_id ?? null,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const value = parseTypedAmount(typed);
  const valid =
    editing === "bank"
      ? bank !== null
      : value !== null && value >= 0 && (editing === "balance" || value <= 20);

  async function save() {
    setPending(true);
    setError(null);
    const share = (value ?? 0) / 100;
    const result = await updateSavingsAccount(
      account.id,
      editing === "bank"
        ? { bankAccountId: bank }
        : editing === "balance"
          ? { balance: value ?? 0 }
          : { annualRate: Math.abs(share - preset) > 1e-9 ? share : null },
    );
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(t("accounts.saved"));
    onClose();
  }

  return (
    <EntrySheet
      onClose={onClose}
      title={t(
        editing === "balance"
          ? "accounts.updateBalance"
          : editing === "rate"
            ? "accounts.editRate"
            : "accounts.linkBank",
      )}
      closeLabel={t("position.close")}
      footer={
        <SaveButton
          label={pending ? t("common.working") : t("accounts.save")}
          disabled={pending || !valid}
          onPress={() => void save()}
        />
      }
    >
      {editing === "bank" ? (
        <View className="pt-2">
          <BankChoice accounts={bankAccounts} value={bank} onChange={setBank} />
        </View>
      ) : (
        <FigureInput
          value={typed}
          onChange={setTyped}
          ink={KIND_INK.savings}
          symbol={editing === "rate" ? "%" : undefined}
          label={t(
            editing === "rate" ? "accounts.addRate" : "accounts.addBalance",
          )}
          caption={t(
            editing === "rate" ? "accounts.addRate" : "accounts.addBalance",
          )}
        />
      )}
      {error ? (
        <Text className="pt-3 text-sm text-destructive">
          {resolveMessage(t, error)}
        </Text>
      ) : null}
    </EntrySheet>
  );
}
