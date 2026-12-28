import { View } from "react-native";

import {
  SAVINGS_KINDS,
  SAVINGS_KIND_SHORT_KEYS,
} from "@finance/core/savings-accounts";
import type {
  BankAccountRole,
  SavingsAccountKind,
} from "@finance/core/types/database";

import { EntrySheet, Field } from "@/components/sheet/EntrySheet";
import { ChipRow } from "@/components/ui/ChipRow";
import { ChoiceRow } from "@/components/ui/ChoiceRow";
import { useT } from "@/providers/LocaleProvider";
import { useOwner } from "@/providers/OwnerProvider";

export interface AccountChoice {
  role: BankAccountRole;
  /** As Épargne, the Livret it is; null while none is chosen. */
  savingsKind: SavingsAccountKind | null;
}

/** What each role is called, wherever an account says what it is. */
const ROLE_KEYS = {
  spending: "bankAccounts.roleSpending",
  joint: "bankAccounts.roleJoint",
  savings: "bankAccounts.roleSavings",
  card: "bankAccounts.roleCard",
  ignored: "bankAccounts.roleIgnored",
} as const satisfies Record<BankAccountRole, string>;

/** « Courant », « Épargne, Livret A »: an account's answer, in its tile. */
export function useRoleLabel() {
  const t = useT();
  return (choice: AccountChoice) =>
    choice.role === "savings" && choice.savingsKind
      ? `${t(ROLE_KEYS.savings)}, ${t(SAVINGS_KIND_SHORT_KEYS[choice.savingsKind])}`
      : t(ROLE_KEYS[choice.role]);
}

/**
 * What one bank account is — Courant, Épargne or Ne pas suivre — and, as
 * Épargne, which Livret on Placements it is: the web's editor, in a sheet.
 * Shared by the question about new accounts and the list of known ones.
 * Under each answer, the thing a user could not guess about it: an account
 * Pluclair does not follow is still billed by open-banking.io.
 */
export function AccountRoleSheet({
  account,
  value,
  onChange,
  onClose,
  disabled = false,
}: {
  /** The account's name, which the sheet is called by. */
  account: string;
  value: AccountChoice;
  onChange: (next: AccountChoice) => void;
  onClose: () => void;
  disabled?: boolean;
}) {
  const t = useT();
  const { space } = useOwner();
  const roles: { role: BankAccountRole; hint?: string }[] = [
    { role: "spending" },
    // « Compte commun », for someone in a shared space (migration 061).
    ...(space || value.role === "joint"
      ? [
          {
            role: "joint" as const,
            hint: space
              ? t("bankAccounts.jointHint", { space: space.name })
              : undefined,
          },
        ]
      : []),
    { role: "savings" },
    // A deferred-debit card shown as its own account, once said so in
    // « Vos cartes » (migration 087).
    ...(value.role === "card"
      ? [{ role: "card" as const, hint: t("bankAccounts.cardHint") }]
      : []),
    { role: "ignored", hint: t("bankAccounts.ignoredBilled") },
  ];

  return (
    <EntrySheet
      title={account}
      closeLabel={t("common.close")}
      onClose={onClose}
    >
      <View className="gap-6 pb-2 pt-1">
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("bankAccounts.roleGroup", { account })}
          className="gap-2"
        >
          {roles.map(({ role, hint }) => (
            <ChoiceRow
              key={role}
              label={t(ROLE_KEYS[role])}
              hint={hint}
              selected={value.role === role}
              disabled={disabled}
              onPress={() => onChange({ ...value, role })}
            />
          ))}
        </View>
        {value.role === "savings" ? (
          <Field label={t("bankAccounts.livretLabel")}>
            <ChipRow<SavingsAccountKind | "">
              label={t("bankAccounts.livretPanel")}
              value={value.savingsKind ?? ""}
              onChange={(kind) =>
                onChange({ ...value, savingsKind: kind === "" ? null : kind })
              }
              options={SAVINGS_KINDS.map((kind) => ({
                value: kind,
                label: t(SAVINGS_KIND_SHORT_KEYS[kind]),
              }))}
            />
          </Field>
        ) : null}
      </View>
    </EntrySheet>
  );
}
