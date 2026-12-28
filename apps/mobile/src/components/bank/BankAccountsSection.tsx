import { useState } from "react";
import { View } from "react-native";

import { bankAttention } from "@finance/core/bank-attention";
import {
  awaitingRole,
  groupByBank,
  isFollowed,
  proposeForAccount,
} from "@finance/core/bank-accounts";
import { formatFullDate, todayIsoLocal } from "@finance/core/constants";
import { resolveMessage } from "@finance/core/i18n/t";
import { SAVINGS_KIND_SHORT_KEYS } from "@finance/core/savings-accounts";
import type {
  BankAccount,
  SavingsAccountKind,
} from "@finance/core/types/database";

import {
  AccountRoleSheet,
  useRoleLabel,
  type AccountChoice,
} from "@/components/bank/AccountRoleEditor";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { Text } from "@/components/ui/Text";
import { TileRow } from "@/components/ui/TileRow";
import { fileBankAccounts } from "@/lib/mutations";
import { useFormatCurrency } from "@/providers/CurrencyProvider";
import { useLocale, useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";
import { useThemeColors } from "@/theme/useThemeColors";

/** Which Livret reads which bank account, from Placements. */
export interface LivretLink {
  kind: SavingsAccountKind;
  bankAccountId: string | null;
}

/**
 * The accounts the user has already said something about, bank by bank —
 * the web's list. Each bank says how long it still shares; each account
 * says what it is, and changing that is in its own sheet, saved at once. The
 * accounts no one has answered for yet are the new-accounts card's. The way
 * to add a bank sits at the bottom, where someone looking for a missing
 * account ends up.
 */
export function BankAccountsSection({
  accounts,
  livrets,
  onAddBank,
}: {
  accounts: BankAccount[];
  livrets: LivretLink[];
  onAddBank: (() => void) | null;
}) {
  const t = useT();
  const awaiting = new Set(
    awaitingRole(accounts).map((account) => account.provider_account_id),
  );
  const known = accounts.filter(
    (account) => !awaiting.has(account.provider_account_id),
  );
  if (known.length === 0) {
    return null;
  }

  return (
    <Section
      title={t("bankAccounts.heading")}
      detail={t("bankAccounts.body")}
      gap={20}
    >
      {groupByBank(known).map((group) => (
        <View key={group.bank ?? ""} className="gap-2">
          <BankHeading
            bank={group.bank}
            consentValidUntil={group.consentValidUntil}
            followed={group.accounts.some((account) =>
              isFollowed(account.role),
            )}
          />
          {group.accounts.map((account) => (
            <KnownAccountRow
              key={account.provider_account_id}
              account={account}
              livret={
                livrets.find(
                  (link) => link.bankAccountId === account.provider_account_id,
                )?.kind ?? null
              }
            />
          ))}
        </View>
      ))}

      {onAddBank ? (
        <Button
          label={t("bankAccounts.addBank")}
          variant="secondary"
          onPress={onAddBank}
        />
      ) : null}
    </Section>
  );
}

/**
 * A bank's name, and how long it still shares: the same window the renewal
 * reminder uses. Only a bank where an account is followed is asked to be
 * renewed; for the others an ended consent is not worth a line.
 */
export function BankHeading({
  bank,
  consentValidUntil,
  followed,
}: {
  bank: string | null;
  consentValidUntil: string | null;
  /** Whether an account here is Courant or Épargne. */
  followed: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const colors = useThemeColors();
  const attention = consentValidUntil
    ? bankAttention(
        { status: "active", consent_valid_until: consentValidUntil },
        todayIsoLocal(),
      )
    : null;
  const date = consentValidUntil
    ? formatFullDate(consentValidUntil.slice(0, 10), locale)
    : null;
  const renew = attention?.kind === "renew" ? attention : null;
  const ended = renew !== null && renew.daysLeft < 0;
  const warn = followed && renew !== null;

  return (
    <View className="gap-0.5 pb-1">
      <Text className="font-semibold">
        {bank ?? t("bankAccounts.otherBank")}
      </Text>
      {date && (followed || !ended) ? (
        <Text
          variant="muted"
          className={warn ? "font-medium" : undefined}
          style={warn ? { color: colors.warning } : undefined}
        >
          {!warn
            ? t("bankAccounts.consentUntil", { date })
            : ended
              ? t("bankAccounts.consentEnded")
              : t("bankAccounts.consentSoon", { date })}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * An account among its bank's: what the bank calls it, its balance, what it
 * was said to be. A press opens what it is.
 */
export function AccountTile({
  account,
  answer,
  onPress,
}: {
  account: BankAccount;
  answer: AccountChoice;
  onPress: () => void;
}) {
  const t = useT();
  const formatMoney = useFormatCurrency();
  const roleLabel = useRoleLabel();
  const product =
    account.product &&
    account.product.trim().toLowerCase() !== account.label.trim().toLowerCase()
      ? account.product
      : null;
  return (
    <TileRow
      name={account.label}
      amount={
        account.reported_balance !== null && !account.needs_reconnect
          ? formatMoney(Number(account.reported_balance))
          : undefined
      }
      details={[
        product,
        account.needs_reconnect
          ? t("bearing.panel.cashAccountsLapsed")
          : roleLabel(answer),
      ].filter((part): part is string => part !== null)}
      faint={answer.role === "ignored"}
      onPress={onPress}
    />
  );
}

function KnownAccountRow({
  account,
  livret,
}: {
  account: BankAccount;
  /** The Livret that reads this account, if one does. */
  livret: SavingsAccountKind | null;
}) {
  const t = useT();
  const { toast } = useToast();
  // An account no one answered for whose consent lapsed is shown here, as
  // what it is in effect: not followed.
  const saved: AccountChoice = {
    role: account.role ?? "ignored",
    savingsKind: livret,
  };
  // What was just chosen, shown until the account read back says it.
  const [chosen, setChosen] = useState<AccountChoice | null>(null);
  if (
    chosen &&
    chosen.role === saved.role &&
    chosen.savingsKind === saved.savingsKind
  ) {
    setChosen(null);
  }
  const [pending, setPending] = useState(false);
  const [open, setOpen] = useState(false);

  async function change(next: AccountChoice) {
    if (pending) {
      return;
    }
    // Becoming Épargne, it is the Livret its names say, unless one reads it.
    const savingsKind =
      next.role !== "savings"
        ? null
        : (next.savingsKind ?? proposeForAccount(account).savingsKind);
    setChosen({ role: next.role, savingsKind });
    setPending(true);
    const result = await fileBankAccounts([
      {
        accountId: account.provider_account_id,
        role: next.role,
        savingsKind,
        livretName: savingsKind
          ? t(SAVINGS_KIND_SHORT_KEYS[savingsKind])
          : undefined,
      },
    ]);
    setPending(false);
    if (result.error !== undefined) {
      setChosen(null);
      toast(resolveMessage(t, result.error), "error");
    } else if (result.taken.length > 0) {
      setChosen(null);
      toast(
        t("bankAccounts.livretTaken", {
          count: result.taken.length,
          names: result.taken.join(", "),
        }),
      );
    }
  }

  return (
    <>
      <AccountTile
        account={account}
        answer={chosen ?? saved}
        onPress={() => {
          // Never answered for and unreadable: nothing to decide until it
          // can be read again, when it is asked about with the new accounts.
          if (account.role !== null || !account.needs_reconnect) {
            setOpen(true);
          }
        }}
      />
      {open ? (
        <AccountRoleSheet
          account={account.label}
          value={chosen ?? saved}
          onChange={(next) => void change(next)}
          onClose={() => setOpen(false)}
          disabled={pending}
        />
      ) : null}
    </>
  );
}
