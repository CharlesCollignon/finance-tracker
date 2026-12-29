import { useState } from "react";
import { View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

import {
  ENVELOPE_NAME_KEYS,
  ENVELOPE_SHORT_KEYS,
} from "@finance/core/future-plan";
import { resolveMessage } from "@finance/core/i18n/t";
import { INVESTMENT_WALLET_IDS } from "@finance/core/investments";
import {
  FRENCH_SAVINGS_2026,
  SAVINGS_KINDS,
  SAVINGS_KIND_RATE_KEYS,
} from "@finance/core/savings-accounts";
import type {
  BankAccount,
  SavingsAccountKind,
  WalletId,
} from "@finance/core/types/database";

import { NumberField } from "@/components/plan/Fields";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { Press } from "@/components/ui/Press";
import { EntrySheet, Field, SaveButton } from "@/components/sheet/EntrySheet";
import { Text } from "@/components/ui/Text";
import { addSavingsAccount, showWallet } from "@/lib/savings-accounts";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useT } from "@/providers/LocaleProvider";
import { usePrivacy } from "@/providers/PrivacyProvider";
import { useToast } from "@/providers/ToastProvider";
import { ICON } from "@/theme/tokens";
import { useThemeColors } from "@/theme/useThemeColors";

export type AccountKey = SavingsAccountKind | WalletId;

/** A PEL keeps its opening year's rate, a bank livret its bank's. */
const OWN_RATE: readonly SavingsAccountKind[] = ["pel", "livret"];

/**
 * Adding an account: pick the kind, and for a savings account say what is
 * in it — or read it from the bank, when the bank reports that account.
 * Only the kinds not already there are offered.
 */
export function AddAccountSheet({
  open,
  takenSavings,
  takenWallets,
  bankAccounts,
  onClose,
  onAdded,
}: {
  open: boolean;
  takenSavings: readonly SavingsAccountKind[];
  takenWallets: readonly WalletId[];
  /** The bank accounts a new savings account could read its balance from. */
  bankAccounts: readonly BankAccount[];
  onClose: () => void;
  onAdded: (key: AccountKey) => void;
}) {
  const t = useT();
  const { toast } = useToast();
  const [kind, setKind] = useState<SavingsAccountKind | null>(null);
  const [balance, setBalance] = useState(0);
  const [rate, setRate] = useState(0);
  const [source, setSource] = useState<"typed" | "bank">("typed");
  const [bankId, setBankId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savings = SAVINGS_KINDS.filter((id) => !takenSavings.includes(id));
  const wallets = INVESTMENT_WALLET_IDS.filter(
    (id) => !takenWallets.includes(id),
  );

  function close() {
    setKind(null);
    setBalance(0);
    setSource("typed");
    setBankId(null);
    setError(null);
    onClose();
  }

  function pickSavings(next: SavingsAccountKind) {
    setKind(next);
    setRate(FRENCH_SAVINGS_2026[next].rate);
    setBalance(0);
    setSource("typed");
    setBankId(null);
    setError(null);
  }

  async function addWallet(wallet: WalletId) {
    setPending(true);
    setError(null);
    const result = await showWallet(wallet);
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(t("accounts.added", { name: t(ENVELOPE_SHORT_KEYS[wallet]) }));
    onAdded(wallet);
    close();
  }

  async function confirmSavings() {
    if (!kind) {
      return;
    }
    const bank =
      source === "bank"
        ? bankAccounts.find((account) => account.provider_account_id === bankId)
        : undefined;
    if (source === "bank" && !bank) {
      setError("errors.invalidInput");
      return;
    }
    setPending(true);
    setError(null);
    const name = t(ENVELOPE_SHORT_KEYS[kind]);
    const preset = FRENCH_SAVINGS_2026[kind].rate;
    const result = await addSavingsAccount({
      kind,
      categoryName: name,
      // Kept beside the link, so stopping it later leaves a balance behind.
      balance: bank ? Math.max(0, Number(bank.reported_balance ?? 0)) : balance,
      annualRate:
        OWN_RATE.includes(kind) && Math.abs(rate - preset) > 1e-9 ? rate : null,
      bankAccountId: bank?.provider_account_id ?? null,
    });
    setPending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    toast(
      t("accounts.addedSavings", {
        name,
        category: result.categoryName ?? name,
      }),
    );
    onAdded(kind);
    close();
  }

  return (
    <EntrySheet
      visible={open}
      onClose={close}
      title={kind ? t(ENVELOPE_SHORT_KEYS[kind]) : t("accounts.addTitle")}
      closeLabel={t("position.close")}
      onBack={kind ? () => setKind(null) : undefined}
      backLabel={t("accounts.addTitle")}
      footer={
        kind ? (
          <SaveButton
            label={pending ? t("common.working") : t("accounts.addConfirm")}
            disabled={pending || (source === "bank" && !bankId)}
            onPress={() => void confirmSavings()}
          />
        ) : undefined
      }
    >
      {kind ? (
        <View className="gap-6">
          <Text variant="muted">{t(ENVELOPE_NAME_KEYS[kind])}</Text>

          {bankAccounts.length > 0 ? (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t("accounts.addBalance")}
              className="gap-2"
            >
              <ChoiceRow
                label={t("accounts.addTypeIt")}
                selected={source === "typed"}
                onPress={() => setSource("typed")}
              />
              <ChoiceRow
                label={t("accounts.addFromBank")}
                selected={source === "bank"}
                onPress={() => setSource("bank")}
              />
            </View>
          ) : null}

          {source === "bank" && bankAccounts.length > 0 ? (
            <Field label={t("mix.whichBankAccount")}>
              <BankChoice
                accounts={bankAccounts}
                value={bankId}
                onChange={setBankId}
              />
            </Field>
          ) : (
            <View className="flex-row">
              <NumberField
                label={t("accounts.addBalance")}
                kind="money"
                value={balance}
                onChange={setBalance}
              />
            </View>
          )}

          {OWN_RATE.includes(kind) ? (
            <View className="gap-2">
              <View className="flex-row">
                <NumberField
                  label={t("accounts.addRate")}
                  kind="percent"
                  value={rate}
                  max={0.2}
                  onChange={setRate}
                />
              </View>
              <Text variant="muted">{t(SAVINGS_KIND_RATE_KEYS[kind])}</Text>
            </View>
          ) : null}

          {error ? (
            <Text accessibilityRole="alert" className="text-destructive">
              {resolveMessage(t, error)}
            </Text>
          ) : null}
        </View>
      ) : (
        <View className="gap-8">
          {savings.length === 0 && wallets.length === 0 ? (
            <Text variant="muted">{t("accounts.allAdded")}</Text>
          ) : null}

          {savings.length > 0 ? (
            <KindGroup
              title={t("accounts.savingsGroup")}
              kinds={savings}
              disabled={pending}
              onPick={(id) => pickSavings(id as SavingsAccountKind)}
            />
          ) : null}

          {wallets.length > 0 ? (
            <KindGroup
              title={t("accounts.investGroup")}
              kinds={wallets}
              disabled={pending}
              onPick={(id) => void addWallet(id as WalletId)}
            />
          ) : null}

          {error ? (
            <Text accessibilityRole="alert" className="text-destructive">
              {resolveMessage(t, error)}
            </Text>
          ) : null}
        </View>
      )}
    </EntrySheet>
  );
}

/** The accounts of one sort that are not there yet, each one press to add. */
function KindGroup({
  title,
  kinds,
  disabled,
  onPick,
}: {
  title: string;
  kinds: readonly AccountKey[];
  disabled: boolean;
  onPick: (kind: AccountKey) => void;
}) {
  const t = useT();
  const colors = useThemeColors();
  return (
    <View className="gap-3">
      <Text variant="label" accessibilityRole="header">
        {title}
      </Text>
      <View className="gap-2">
        {kinds.map((id) => {
          const name = t(ENVELOPE_SHORT_KEYS[id]);
          const full = t(ENVELOPE_NAME_KEYS[id]);
          return (
            <Press
              key={id}
              accessibilityRole="button"
              accessibilityLabel={full === name ? name : `${name}, ${full}`}
              disabled={disabled}
              onPress={() => onPick(id)}
              className="min-h-16 flex-row items-center gap-3 rounded-card bg-well py-3 pl-[18px] pr-4"
            >
              <View className="min-w-0 flex-1 gap-0.5">
                <Text className="font-semibold">{name}</Text>
                {full !== name ? <Text variant="muted">{full}</Text> : null}
              </View>
              <Ionicons
                name="add"
                size={ICON.lg}
                color={colors.mutedForeground}
              />
            </Press>
          );
        })}
      </View>
    </View>
  );
}

/** The bank's accounts, with what each reported, to read a balance from. */
export function BankChoice({
  accounts,
  value,
  onChange,
}: {
  accounts: readonly BankAccount[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  const t = useT();
  const formatEuro = useFormatCurrency();
  const { hidden } = usePrivacy();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("accounts.addFromBank")}
      className="gap-2"
    >
      {accounts.map((account) => (
        <ChoiceRow
          key={account.provider_account_id}
          label={account.label}
          hint={
            account.reported_balance === null || hidden
              ? undefined
              : formatEuro(Number(account.reported_balance))
          }
          selected={account.provider_account_id === value}
          onPress={() => onChange(account.provider_account_id)}
        />
      ))}
    </View>
  );
}
