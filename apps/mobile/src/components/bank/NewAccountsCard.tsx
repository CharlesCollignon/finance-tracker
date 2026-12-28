import { useState } from "react";
import { View } from "react-native";

import { groupByBank, proposeForAccount } from "@finance/core/bank-accounts";
import { resolveMessage } from "@finance/core/i18n/t";
import { SAVINGS_KIND_SHORT_KEYS } from "@finance/core/savings-accounts";
import type { BankAccount } from "@finance/core/types/database";

import {
  AccountRoleSheet,
  type AccountChoice,
} from "@/components/bank/AccountRoleEditor";
import { AccountTile, BankHeading } from "@/components/bank/BankAccountsSection";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { fileBankAccounts } from "@/lib/mutations";
import { useT } from "@/providers/LocaleProvider";
import { useToast } from "@/providers/ToastProvider";

/**
 * The accounts nobody has said anything about yet — every account of a
 * first connection, or those of a bank added since — asked about together:
 * the web's card. Each arrives with the likeliest answer already chosen,
 * from what its bank says it is, and « C'est bon » files them all, making
 * the Livrets on Placements that do not exist yet. The Bank screen then
 * brings in the new current accounts' history on its own.
 */
export function NewAccountsCard({ accounts }: { accounts: BankAccount[] }) {
  const t = useT();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  // Only what the user changed; every other account shows its proposal, so
  // an account that turns up while the card is open is pre-filled too.
  const [changed, setChanged] = useState<Record<string, AccountChoice>>({});

  const choiceFor = (account: BankAccount): AccountChoice =>
    changed[account.provider_account_id] ?? proposeForAccount(account);

  async function confirm() {
    if (pending) {
      return;
    }
    setPending(true);
    const result = await fileBankAccounts(
      accounts.map((account) => {
        const choice = choiceFor(account);
        const savingsKind =
          choice.role === "savings" ? choice.savingsKind : null;
        return {
          accountId: account.provider_account_id,
          role: choice.role,
          savingsKind,
          livretName: savingsKind
            ? t(SAVINGS_KIND_SHORT_KEYS[savingsKind])
            : undefined,
        };
      }),
    );
    setPending(false);
    if (result.error !== undefined) {
      toast(resolveMessage(t, result.error), "error");
      return;
    }
    toast(
      result.taken.length > 0
        ? t("bankAccounts.livretTaken", {
            count: result.taken.length,
            names: result.taken.join(", "),
          })
        : t("bankAccounts.confirmed"),
      result.taken.length > 0 ? "default" : "success",
    );
  }

  const open =
    accounts.find((account) => account.provider_account_id === openId) ?? null;

  return (
    <Section
      title={t("bankAccounts.newTitle", { count: accounts.length })}
      detail={t("bankAccounts.newBody")}
      gap={20}
    >
      {groupByBank(accounts).map((group) => (
        <View key={group.bank ?? ""} className="gap-2">
          <BankHeading
            bank={group.bank}
            consentValidUntil={group.consentValidUntil}
            followed={false}
          />
          {group.accounts.map((account) => (
            <AccountTile
              key={account.provider_account_id}
              account={account}
              answer={choiceFor(account)}
              onPress={() => setOpenId(account.provider_account_id)}
            />
          ))}
        </View>
      ))}

      <Button
        label={pending ? t("common.working") : t("bankAccounts.confirm")}
        size="lg"
        disabled={pending}
        onPress={() => void confirm()}
      />

      {open ? (
        <AccountRoleSheet
          account={open.label}
          value={choiceFor(open)}
          disabled={pending}
          onChange={(next) =>
            setChanged((current) => ({
              ...current,
              [open.provider_account_id]: next,
            }))
          }
          onClose={() => setOpenId(null)}
        />
      ) : null}
    </Section>
  );
}
